import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listOrders } from "@lib/data/orders"
import { getI18n } from "@lib/i18n/server"
import OrderOverview from "@modules/account/components/order-overview"
import TransferRequestForm from "@modules/account/components/transfer-request-form"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.account.orders.metaTitle, robots: { index: false } }
}

export default async function Orders() {
  const orders = await listOrders()
  const { t } = await getI18n()

  if (!orders) {
    notFound()
  }

  return (
    <div className="w-full flex flex-col gap-6" data-testid="orders-page-wrapper">
      <div className="flex flex-col gap-y-2">
        <h1 className="text-2xl font-semibold text-canari">{t.account.orders.title}</h1>
        <p className="text-sm text-nuit/70">{t.account.orders.text}</p>
      </div>
      <OrderOverview orders={orders} />
      <TransferRequestForm />
    </div>
  )
}
