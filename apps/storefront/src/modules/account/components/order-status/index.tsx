import { HttpTypes } from "@medusajs/types"

import { getDictionary, type Lang } from "@lib/i18n"

/** Libellés de livraison et de paiement d'une commande. */
export function orderStatusLabels(order: HttpTypes.StoreOrder, lang: Lang) {
  const o = getDictionary(lang).account.orders
  if (order.status === "canceled") {
    return { canceled: true, delivery: o.canceled, payment: null as string | null }
  }
  return {
    canceled: false,
    delivery: o.fulfillment[order.fulfillment_status] ?? order.fulfillment_status,
    payment: o.payment[order.payment_status] ?? order.payment_status,
  }
}

export function StatusBadges({ order, lang }: { order: HttpTypes.StoreOrder; lang: Lang }) {
  const s = orderStatusLabels(order, lang)
  const o = getDictionary(lang).account.orders
  const delivered = order.fulfillment_status === "delivered"

  return (
    <div className="flex flex-wrap gap-2 text-xs" data-testid="order-status">
      <span
        className={
          s.canceled
            ? "rounded-full bg-red-100 px-3 py-1 font-semibold text-red-700"
            : delivered
              ? "rounded-full bg-sauge px-3 py-1 font-semibold text-nuit"
              : "rounded-full bg-beige px-3 py-1 font-semibold text-canari"
        }
        title={o.deliveryStatus}
      >
        {s.delivery}
      </span>
      {s.payment && (
        <span className="rounded-full border border-canari/20 px-3 py-1 text-nuit/70" title={o.paymentStatus}>
          {s.payment}
        </span>
      )}
    </div>
  )
}
