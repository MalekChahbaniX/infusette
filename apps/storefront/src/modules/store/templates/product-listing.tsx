import { HttpTypes } from "@medusajs/types"

import { getI18n } from "@lib/i18n/server"
import ProductGrid from "@modules/products/components/product-grid"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Liste de produits d'une collection ou d'une catégorie (même style que la boutique). */
export default async function ProductListing({
  title,
  description,
  products,
}: {
  title: string
  description?: string | null
  products: HttpTypes.StoreProduct[]
}) {
  const { t } = await getI18n()

  return (
    <div className="content-container py-10 small:py-16" data-testid="category-container">
      <div className="mb-10 flex flex-col gap-y-2">
        <LocalizedClientLink href="/store" className="text-sm text-canari hover:underline">
          {t.store.title}
        </LocalizedClientLink>
        <h1 className="text-3xl small:text-4xl font-semibold text-canari" data-testid="category-page-title">
          {title}
        </h1>
        {description && <p className="text-nuit/70">{description}</p>}
        <p className="text-sm text-nuit/50">{t.store.count(products.length)}</p>
      </div>
      {products.length ? (
        <ProductGrid products={products} data-testid="products-list" />
      ) : (
        <p className="text-nuit/70">{t.store.empty}</p>
      )}
    </div>
  )
}
