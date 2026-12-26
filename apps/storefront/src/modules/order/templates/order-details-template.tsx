import { HttpTypes } from "@medusajs/types"

import { gouvernoratName } from "@lib/gouvernorats"
import { getI18n } from "@lib/i18n/server"
import { convertToLocale } from "@lib/util/money"
import { StatusBadges } from "@modules/account/components/order-status"
import { formatDate } from "@modules/account/lib"
import CartTotals from "@modules/common/components/cart-totals"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

/** Détail d'une commande dans « Mes commandes ». */
export default async function OrderDetailsTemplate({ order }: { order: HttpTypes.StoreOrder }) {
  const { t, lang } = await getI18n()
  const o = t.account.orders
  const address = order.shipping_address
  const providerId = order.payment_collections?.[0]?.payments?.[0]?.provider_id
  const payment = providerId ? t.checkout.payments[providerId] : undefined
  const toPayOnDelivery = providerId === "pp_cod_cod" && order.payment_status !== "captured"

  return (
    <div className="flex flex-col gap-6" data-testid="order-details-container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-canari" data-testid="order-id">
            {o.number(order.display_id ?? "")}
          </h1>
          <p className="text-sm text-nuit/60">
            <span data-testid="order-date">{formatDate(order.created_at, lang)}</span>
            {order.email && ` · ${o.emailSent(order.email)}`}
          </p>
        </div>
        <LocalizedClientLink
          href="/account/orders"
          className="text-sm text-canari hover:underline"
          data-testid="back-to-overview-button"
        >
          {o.backToList}
        </LocalizedClientLink>
      </div>

      <StatusBadges order={order} lang={lang} />

      <section className="rounded-3xl bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-canari">{t.order.items}</h2>
        <ul className="divide-y divide-canari/10" data-testid="products-table">
          {(order.items ?? []).map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3" data-testid="product-row">
              <div className="w-14 shrink-0">
                <Thumbnail thumbnail={item.thumbnail} size="square" alt={item.product_title ?? ""} />
              </div>
              <span className="flex-1 text-sm">
                <span className="font-semibold text-canari" data-testid="product-name">
                  {item.product_title}
                </span>
                <span className="text-nuit/60"> × {item.quantity}</span>
              </span>
              <span className="text-sm font-semibold whitespace-nowrap">
                {convertToLocale({ amount: item.total ?? 0, currency_code: order.currency_code })}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <CartTotals totals={order} totalLabel={toPayOnDelivery ? t.checkout.payOnDelivery : undefined} />
        </div>
      </section>

      <div className="grid grid-cols-1 small:grid-cols-2 gap-4 text-sm">
        {address && (
          <section className="rounded-3xl bg-beige p-5" data-testid="shipping-address-summary">
            <h2 className="mb-2 font-semibold text-canari">{t.order.delivery}</h2>
            <p className="text-nuit/80 leading-relaxed">
              <bdi>
                {address.first_name} {address.last_name}
              </bdi>
              <br />
              <bdi>
                {address.address_1}
                {address.address_2 ? `, ${address.address_2}` : ""}
              </bdi>
              <br />
              {[address.city, gouvernoratName(address.province, lang)].filter(Boolean).join(", ")}
              <br />
              <span dir="ltr">{address.phone}</span>
            </p>
            {order.shipping_methods?.[0]?.name && (
              <p className="mt-2 text-nuit/60" data-testid="shipping-method-summary">
                {order.shipping_methods[0].name}
              </p>
            )}
          </section>
        )}
        <section className="rounded-3xl bg-beige p-5">
          <h2 className="mb-2 font-semibold text-canari">{t.order.payment}</h2>
          <p className="text-nuit/80">{payment?.title ?? providerId}</p>
          {payment?.text && <p className="mt-1 text-nuit/60">{payment.text}</p>}
        </section>
      </div>
    </div>
  )
}
