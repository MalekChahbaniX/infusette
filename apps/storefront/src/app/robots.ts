import { getSiteOrigin } from "@lib/util/site"
import type { MetadataRoute } from "next"

// Généré à la demande (backend injoignable pendant la construction de l'image).
export const dynamic = "force-dynamic"

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getSiteOrigin()

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/*/cart",
        "/*/checkout",
        "/*/account",
        "/*/order/",
        "/buy/",
      ],
    },
    sitemap: `${origin}/sitemap.xml`,
  }
}
