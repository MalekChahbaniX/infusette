import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listAllProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { getI18n } from "@lib/i18n/server"
import ProductGrid from "@modules/products/components/product-grid"
import SearchSuggestions from "@modules/search/components/search-suggestions"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.store.title, description: t.store.text }
}

/**
 * Boutique : tout le catalogue, rendu côté serveur dans la langue courante.
 * (Le catalogue est petit ; filtres et pagination viendront s'il grandit.)
 */
export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const region = await getRegion(countryCode)

  if (!region) {
    notFound()
  }

  const [products, { t }] = await Promise.all([
    listAllProducts(countryCode),
    getI18n(),
  ])

  return (
    <div className="content-container py-10 small:py-16" data-testid="category-container">
      <div className="mb-10 flex flex-col gap-y-2">
        <h1 className="text-3xl small:text-4xl font-semibold text-canari" data-testid="store-page-title">
          {t.store.title}
        </h1>
        <p className="text-nuit/70">{t.store.text}</p>
        <p className="text-sm text-nuit/50">{t.store.count(products.length)}</p>
      </div>
      {products.length ? (
        <ProductGrid products={products} data-testid="products-list" />
      ) : (
        <p className="text-nuit/70">{t.store.empty}</p>
      )}
      <div className="mt-16 flex justify-center text-center">
        <SearchSuggestions />
      </div>
    </div>
  )
}
