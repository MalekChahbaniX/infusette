import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import { getI18n } from "@lib/i18n/server"
import Product from "../product-preview"

type RelatedProductsProps = {
  product: HttpTypes.StoreProduct
  countryCode: string
}

export default async function RelatedProducts({
  product,
  countryCode,
}: RelatedProductsProps) {
  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  // edit this function to define your related products logic
  const queryParams: HttpTypes.StoreProductListParams = {}
  if (region?.id) {
    queryParams.region_id = region.id
  }
  if (product.collection_id) {
    queryParams.collection_id = [product.collection_id]
  }
  if (product.tags) {
    queryParams.tag_id = product.tags
      .map((t) => t.id)
      .filter(Boolean) as string[]
  }
  queryParams.is_giftcard = false

  const products = await listProducts({
    queryParams,
    countryCode,
  }).then(({ response }) => {
    return response.products.filter(
      (responseProduct) => responseProduct.id !== product.id
    )
  })

  if (!products.length) {
    return null
  }

  const { t } = await getI18n()

  return (
    <div className="product-page-constraint">
      <div className="flex flex-col items-center text-center mb-12">
        <h2 className="text-2xl small:text-3xl font-semibold text-canari">
          {t.product.related}
        </h2>
        <p className="mt-2 text-nuit/70 max-w-lg">{t.product.relatedText}</p>
      </div>

      <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-4 small:gap-x-6 gap-y-10">
        {products.map((product) => (
          <li key={product.id}>
            <Product product={product} isFeatured />
          </li>
        ))}
      </ul>
    </div>
  )
}
