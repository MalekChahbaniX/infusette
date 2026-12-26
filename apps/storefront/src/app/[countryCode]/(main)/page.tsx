import { Metadata } from "next"

import { getFeatures } from "@lib/data/features"
import { listAllProducts } from "@lib/data/products"
import { getI18n } from "@lib/i18n/server"
import About from "@modules/home/components/about"
import Hero from "@modules/home/components/hero"
import Needs from "@modules/home/components/needs"
import SearchBand from "@modules/home/components/search-band"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductGrid from "@modules/products/components/product-grid"
import { getRegion, listRegions } from "@lib/data/regions"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"

// Rendu à la requête : la langue (cookie) change le contenu. Les données
// produits restent en cache côté Next.
export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, { t }] = await Promise.all([getSiteOrigin(), getI18n()])

  return {
    title: { absolute: t.meta.title },
    description: t.meta.description,
    alternates: {
      canonical: `${origin}/${countryCode}`,
    },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  const [products, { t }, features] = await Promise.all([
    listAllProducts(countryCode),
    getI18n(),
    getFeatures(),
  ])

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const homeUrl = `${origin}/${countryCode}`
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <Hero />
      <Needs />
      <section className="content-container pb-16 small:pb-24">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl small:text-3xl font-semibold text-canari">
              {t.home.packsTitle}
            </h2>
            <p className="mt-2 text-nuit/70">{t.home.packsText}</p>
          </div>
          <LocalizedClientLink
            href="/store"
            className="shrink-0 text-sm font-semibold text-canari underline-offset-4 hover:underline"
          >
            {t.home.viewAll}
          </LocalizedClientLink>
        </div>
        <ProductGrid products={products} data-testid="home-products" />
      </section>
      <About />
      {features.symptom_search && <SearchBand countryCode={countryCode} />}
    </>
  )
}
