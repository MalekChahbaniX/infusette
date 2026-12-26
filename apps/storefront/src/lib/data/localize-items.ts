import "server-only"

import { HttpTypes } from "@medusajs/types"

import { sdk } from "@lib/config"
import { getLocale } from "@lib/data/locale-actions"

type WithItems = { items?: HttpTypes.StoreCartLineItem[] | HttpTypes.StoreOrderLineItem[] | null }

/**
 * Les lignes de panier/commande gardent le titre français du produit (copie
 * figée) et Medusa ne traduit pas les relations imbriquées. En arabe, on
 * remplace `product_title` par le titre traduit lu sur /store/products.
 */
export async function localizeItemTitles<T extends WithItems>(records: T[]): Promise<T[]> {
  const locale = await getLocale()
  if (!locale?.startsWith("ar")) return records

  const ids = [
    ...new Set(records.flatMap((r) => (r.items ?? []).map((i) => i.product_id).filter(Boolean) as string[])),
  ]
  if (!ids.length) return records

  const titles = await sdk.client
    .fetch<HttpTypes.StoreProductListResponse>("/store/products", {
      method: "GET",
      query: { id: ids, fields: "id,title", limit: ids.length },
      next: { revalidate: 300, tags: ["products"] },
      cache: "force-cache",
    })
    .then(({ products }) => new Map(products.map((p) => [p.id, p.title])))
    .catch(() => new Map<string, string>())

  for (const record of records) {
    for (const item of record.items ?? []) {
      const title = item.product_id ? titles.get(item.product_id) : undefined
      if (title) item.product_title = title
    }
  }
  return records
}
