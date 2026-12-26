"use client"

import { HttpTypes } from "@medusajs/types"

import { useI18n } from "@lib/i18n/client"
import { convertToLocale } from "@lib/util/money"
import { formatDate } from "@modules/account/lib"
import { StatusBadges } from "@modules/account/components/order-status"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

const OrderCard = ({ order }: { order: HttpTypes.StoreOrder }) => {
  const { t, lang } = useI18n()
  const o = t.account.orders
  const quantity = order.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0
  const items = order.items ?? []

  return (
    <div className="rounded-3xl bg-white p-5 flex flex-col gap-4" data-testid="order-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-lg font-semibold text-canari" data-testid="order-display-id">
            {o.number(order.display_id ?? "")}
          </p>
          <p className="text-sm text-nuit/60">
            <span data-testid="order-created-at">{formatDate(order.created_at, lang)}</span>
            {" · "}
            {o.itemsCount(quantity)}
            {" · "}
            <span className="font-semibold text-nuit" data-testid="order-amount">
              {convertToLocale({ amount: order.total, currency_code: order.currency_code })}
            </span>
          </p>
        </div>
        <StatusBadges order={order} lang={lang} />
      </div>

      <div className="flex gap-3">
        {items.slice(0, 3).map((item) => (
          <div key={item.id} className="w-16 shrink-0" data-testid="order-item" title={item.title}>
            <Thumbnail thumbnail={item.thumbnail} images={[]} size="square" alt={item.product_title ?? ""} />
          </div>
        ))}
        {items.length > 3 && (
          <span className="self-center text-sm text-nuit/60">{o.more(items.length - 3)}</span>
        )}
      </div>

      <LocalizedClientLink
        href={`/account/orders/details/${order.id}`}
        className="self-end rounded-full border border-canari px-5 py-2 text-sm font-semibold text-canari hover:bg-canari hover:text-creme"
        data-testid="order-details-link"
      >
        {o.details}
      </LocalizedClientLink>
    </div>
  )
}

export default OrderCard
