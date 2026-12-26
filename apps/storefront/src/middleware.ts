import { HttpTypes } from "@medusajs/types"
import { NextRequest, NextResponse } from "next/server"

// En production (Docker), MEDUSA_BACKEND_URL / MEDUSA_PUBLISHABLE_KEY sont lus au
// démarrage : adresse interne du backend et clé sans reconstruire l'image.
const BACKEND_URL = process.env.MEDUSA_BACKEND_URL || process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
const PUBLISHABLE_API_KEY =
  process.env.MEDUSA_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "tn"

const regionMapCache = {
  regionMap: new Map<string, HttpTypes.StoreRegion>(),
  regionMapUpdated: Date.now(),
}

async function getRegionMap(cacheId: string) {
  const { regionMap, regionMapUpdated } = regionMapCache

  if (!BACKEND_URL) {
    throw new Error(
      "Middleware.ts: Error fetching regions. Did you set up regions in your Medusa Admin and define a NEXT_PUBLIC_MEDUSA_BACKEND_URL environment variable."
    )
  }

  if (
    !regionMap.keys().next().value ||
    regionMapUpdated < Date.now() - 3600 * 1000
  ) {
    let regions: HttpTypes.StoreRegion[] | undefined

    try {
      // Fetch regions from Medusa. We can't use the JS client here because middleware is running on Edge and the client needs a Node environment.
      const response = await fetch(`${BACKEND_URL}/store/regions`, {
        method: "GET",
        headers: {
          "x-publishable-api-key": PUBLISHABLE_API_KEY!,
        },
        next: {
          revalidate: 3600,
          tags: [`regions-${cacheId}`],
        },
        cache: "force-cache",
      })

      if (!response.ok) {
        throw new Error(`Backend returned ${response.status}`)
      }

      ;({ regions } = await response.json())
    } catch (error) {
      // Keep using the regions we have until the backend is back, so an outage doesn't break every page
      if (regionMap.size) {
        return regionMap
      }

      throw error
    }

    if (!regions?.length) {
      return new Map<string, HttpTypes.StoreRegion>()
    }

    // Create a map of country codes to regions.
    const newRegionMap = new Map<string, HttpTypes.StoreRegion>()
    regions.forEach((region: HttpTypes.StoreRegion) => {
      region.countries?.forEach((c) => {
        newRegionMap.set(c.iso_2 ?? "", region)
      })
    })

    regionMapCache.regionMap = newRegionMap
    regionMapCache.regionMapUpdated = Date.now()
  }

  return regionMapCache.regionMap
}

/**
 * Resolves the country code from the URL, falling back to the store default.
 * Not IP-based, so crawlers and AI agents get a stable redirect.
 */
async function getCountryCode(
  request: NextRequest,
  regionMap: Map<string, HttpTypes.StoreRegion | number>
) {
  let countryCode

  const urlCountryCode = request.nextUrl.pathname.split("/")[1]?.toLowerCase()

  if (urlCountryCode && regionMap.has(urlCountryCode)) {
    countryCode = urlCountryCode
  } else if (regionMap.has(DEFAULT_REGION)) {
    countryCode = DEFAULT_REGION
  } else if (regionMap.keys().next().value) {
    countryCode = regionMap.keys().next().value
  }

  return countryCode
}

/** Page d'attente (503) quand le backend ne répond pas : elle se recharge toute seule. */
function backendUnavailable(request: NextRequest) {
  const isArabic = request.cookies.get("_medusa_locale")?.value.startsWith("ar")
  const [title, text] = isArabic
    ? ["نعود بعد لحظات", "المتجر قيد التشغيل. ستُحدَّث الصفحة تلقائيًا."]
    : ["Nous revenons dans un instant", "La boutique démarre. La page se recharge toute seule."]

  return new NextResponse(
    `<!doctype html><html lang="${isArabic ? "ar" : "fr"}" dir="${isArabic ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="15"><title>Infusette</title></head><body style="font-family:sans-serif;text-align:center;padding:20vh 1rem;background:#fffbea;color:#0b4f5c"><h1>${title}</h1><p>${text}</p></body></html>`,
    {
      status: 503,
      headers: { "content-type": "text/html; charset=utf-8", "retry-after": "15", "cache-control": "no-store" },
    }
  )
}

/**
 * Middleware to handle region selection and onboarding status.
 */
export async function middleware(request: NextRequest) {
  // A file name only, like /robots.txt. A "." in an earlier segment, like /_2010_.html/store, is a page.
  if (/\.[a-z0-9]+$/i.test(request.nextUrl.pathname)) {
    return NextResponse.next()
  }

  const cacheIdCookie = request.cookies.get("_medusa_cache_id")
  const cacheId = cacheIdCookie?.value || crypto.randomUUID()

  let regionMap: Map<string, HttpTypes.StoreRegion>
  try {
    regionMap = await getRegionMap(cacheId)
  } catch (error) {
    console.error("Backend injoignable :", error instanceof Error ? error.message : error)
    return backendUnavailable(request)
  }
  const countryCode = await getCountryCode(request, regionMap)

  // if the country code is available, use it, otherwise use the default region
  const country = countryCode || DEFAULT_REGION
  const firstPathSegment = request.nextUrl.pathname.split("/")[1]?.toLowerCase()
  const urlHasCountry = firstPathSegment === country.toLowerCase()

  // Serve the default region at "/" instead of redirecting, so agents and
  // crawlers get the storefront content directly from the root URL.
  if (urlHasCountry || request.nextUrl.pathname === "/") {
    const response = urlHasCountry
      ? NextResponse.next()
      : NextResponse.rewrite(new URL(`/${country}`, request.url))
    if (!cacheIdCookie) {
      response.cookies.set("_medusa_cache_id", cacheId, {
        maxAge: 60 * 60 * 24,
      })
    }
    return response
  }

  // if the url doesn't have the country, redirect to it
  const redirectPath =
    request.nextUrl.pathname === "/" ? "" : request.nextUrl.pathname
  const queryString = request.nextUrl.search || ""
  const redirectUrl = `${request.nextUrl.origin}/${country}${redirectPath}${queryString}`

  return NextResponse.redirect(redirectUrl, 307)
}

export const config = {
  matcher: [
    "/((?!api/|ucp/|buy/|\\.well-known/|_next/static|_next/image|favicon.ico|images/|assets/|.*\\.(?:png|svg|jpg|jpeg|gif|webp)$).*)",
  ],
}
