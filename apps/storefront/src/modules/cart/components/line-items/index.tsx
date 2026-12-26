"use client"

import { HttpTypes } from "@medusajs/types"
import { useState, useTransition } from "react"

import { deleteLineItem, updateLineItem } from "@lib/data/cart"
import { useI18n } from "@lib/i18n/client"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

const MAX_QUANTITY = 10

function Line({
  item,
  currencyCode,
  editable,
}: {
  item: HttpTypes.StoreCartLineItem
  currencyCode: string
  editable: boolean
}) {
  const { t } = useI18n()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState(false)

  const run = (action: () => Promise<unknown>) =>
    startTransition(async () => {
      setError(false)
      try {
        await action()
        notifyCartUpdated()
      } catch {
        setError(true)
      }
    })

  return (
    <li className={`flex gap-4 py-4 ${isPending ? "opacity-60" : ""}`} data-testid="product-row">
      <LocalizedClientLink href={`/products/${item.product_handle}`} className={editable ? "w-20 small:w-24 shrink-0" : "w-16 shrink-0"}>
        <Thumbnail thumbnail={item.thumbnail} images={item.variant?.product?.images} size="square" alt={item.product_title ?? ""} />
      </LocalizedClientLink>
      <div className="flex flex-1 flex-col gap-y-1">
        <div className="flex items-start justify-between gap-2">
          <span className="font-semibold text-canari" data-testid="product-title">
            {item.product_title}
          </span>
          <span className="font-semibold text-nuit whitespace-nowrap" data-testid="product-price">
            {convertToLocale({ amount: item.total ?? item.subtotal ?? 0, currency_code: currencyCode })}
          </span>
        </div>
        <span className="text-xs text-nuit/55">
          {convertToLocale({ amount: item.unit_price ?? 0, currency_code: currencyCode })}
          {!editable && ` × ${item.quantity}`}
        </span>
        {editable && (
          <div className="mt-2 flex items-center gap-x-4 text-sm">
            <label className="flex items-center gap-x-2">
              <span className="text-nuit/60">{t.cart.quantity}</span>
              <select
                value={item.quantity}
                onChange={(e) => run(() => updateLineItem({ lineId: item.id, quantity: Number(e.target.value) }))}
                disabled={isPending}
                className="h-9 rounded-full border border-canari/20 bg-white px-3"
                data-testid="product-select-button"
              >
                {Array.from({ length: Math.max(MAX_QUANTITY, item.quantity) }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => run(() => deleteLineItem(item.id))}
              disabled={isPending}
              className="text-nuit/60 underline-offset-4 hover:text-pack-selfcare hover:underline"
              data-testid="product-delete-button"
            >
              {t.cart.remove}
            </button>
          </div>
        )}
        {error && <p className="text-xs text-pack-selfcare">{t.checkout.errors.generic}</p>}
      </div>
    </li>
  )
}

/** Lignes du panier : version modifiable (page panier) ou compacte (checkout). */
export default function LineItems({
  cart,
  editable = true,
}: {
  cart: HttpTypes.StoreCart
  editable?: boolean
}) {
  const items = [...(cart.items ?? [])].sort((a, b) =>
    (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
  )
  return (
    <ul className="divide-y divide-canari/10" data-testid="items-table">
      {items.map((item) => (
        <Line key={item.id} item={item} currencyCode={cart.currency_code} editable={editable} />
      ))}
    </ul>
  )
}
