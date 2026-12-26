import { HttpTypes } from "@medusajs/types"

import { getProductContent } from "@lib/i18n/product-content"
import { getI18n } from "@lib/i18n/server"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

export default async function ProductInfo({ product }: ProductInfoProps) {
  const { lang, t } = await getI18n()
  const { highlights, sachets, weightGrams } = getProductContent(product, lang)

  return (
    <div id="product-info" className="flex flex-col gap-y-4">
      {product.subtitle && (
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sauge">
          {product.subtitle}
        </span>
      )}
      <h1
        className="text-3xl small:text-4xl font-semibold leading-tight text-canari"
        data-testid="product-title"
      >
        {product.title}
      </h1>
      {(sachets || weightGrams) && (
        <p className="text-sm text-nuit/60">
          {[sachets && `${sachets} ${t.product.sachets}`, weightGrams && `${weightGrams} g`]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      <p
        className="text-nuit/80 leading-relaxed whitespace-pre-line"
        data-testid="product-description"
      >
        {product.description}
      </p>
      {highlights.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {highlights.map((highlight) => (
            <li
              key={highlight}
              className="rounded-full bg-sauge-20 px-3 py-1 text-xs font-medium text-canari"
            >
              {highlight}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
