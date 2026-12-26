import { HttpTypes } from "@medusajs/types"
import ProductPreview from "@modules/products/components/product-preview"

export default function ProductGrid({
  products,
  "data-testid": testId,
}: {
  products: HttpTypes.StoreProduct[]
  "data-testid"?: string
}) {
  return (
    <ul
      className="grid grid-cols-2 small:grid-cols-4 gap-x-4 small:gap-x-6 gap-y-10"
      data-testid={testId}
    >
      {products.map((product) => (
        <li key={product.id}>
          <ProductPreview product={product} isFeatured />
        </li>
      ))}
    </ul>
  )
}
