"use client"

import { HttpTypes } from "@medusajs/types"

import { useI18n } from "@lib/i18n/client"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import OrderCard from "../order-card"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  const { t } = useI18n()
  const o = t.account.orders

  if (orders?.length) {
    return (
      <div className="flex flex-col gap-4 w-full">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    )
  }

  return (
    <div
      className="w-full flex flex-col items-center gap-y-3 rounded-3xl bg-white p-8 text-center"
      data-testid="no-orders-container"
    >
      <h2 className="text-lg font-semibold text-canari">{o.emptyTitle}</h2>
      <p className="text-sm text-nuit/70">{o.emptyText}</p>
      <LocalizedClientLink
        href="/store"
        className="mt-2 rounded-full bg-canari px-6 py-2 text-sm font-semibold text-creme hover:bg-nuit"
        data-testid="continue-shopping-button"
      >
        {o.shop}
      </LocalizedClientLink>
    </div>
  )
}

export default OrderOverview
