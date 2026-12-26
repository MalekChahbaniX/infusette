import { HttpTypes } from "@medusajs/types"

import { gouvernoratName } from "@lib/gouvernorats"
import { getI18n } from "@lib/i18n/server"
import { convertToLocale } from "@lib/util/money"
import CartTotals from "@modules/common/components/cart-totals"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

export default async function OrderCompletedTemplate({ order }: { order: HttpTypes.StoreOrder }) {
  const { t, lang } = await getI18n()
  const address = order.shipping_address
  const providerId = order.payment_collections?.[0]?.payments?.[0]?.provider_id
  const payment = providerId ? t.checkout.payments[providerId] : undefined

  return (
    <div className="content-container max-w-4xl py-10 small:py-16" data-testid="order-complete-container">
      <div className="flex flex-col items-center gap-y-3 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sauge text-2xl text-nuit" aria-hidden>
          ✓
        </span>
        <h1 className="text-3xl small:text-4xl font-semibold text-canari">{t.order.confirmedTitle}</h1>
        <p className="max-w-lg text-nuit/75">{t.order.confirmedText(order.email ?? "")}</p>
        <p className="text-sm text-nuit/60">
          {t.order.number} <strong className="text-canari" data-testid="order-id">{order.display_id}</strong>
          {order.created_at &&
            ` · ${new Date(order.created_at).toLocaleDateString(lang === "ar" ? "ar-TN" : "fr-TN")}`}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 small:grid-cols-[1fr_320px] gap-6">
        <section className="rounded-3xl bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-canari">{t.order.items}</h2>
          <ul className="divide-y divide-canari/10">
            {(order.items ?? []).map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3">
                <div className="w-14 shrink-0">
                  <Thumbnail thumbnail={item.thumbnail} size="square" alt={item.product_title ?? ""} />
                </div>
                <span className="flex-1 text-sm">
                  <span className="font-semibold text-canari">{item.product_title}</span>
                  <span className="text-nuit/60"> × {item.quantity}</span>
                </span>
                <span className="text-sm font-semibold whitespace-nowrap">
                  {convertToLocale({ amount: item.total ?? 0, currency_code: order.currency_code })}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <CartTotals totals={order} totalLabel={providerId === "pp_cod_cod" ? t.checkout.payOnDelivery : undefined} />
          </div>
        </section>

        <div className="flex flex-col gap-4 text-sm">
          {address && (
            <section className="rounded-3xl bg-beige p-5" data-testid="shipping-address-summary">
              <h2 className="mb-2 font-semibold text-canari">{t.order.delivery}</h2>
              <p className="text-nuit/80 leading-relaxed">
                {address.first_name} {address.last_name}
                <br />
                {address.address_1}
                {address.address_2 ? `, ${address.address_2}` : ""}
                <br />
                {[address.city, gouvernoratName(address.province, lang)].filter(Boolean).join(", ")}
                <br />
                <span dir="ltr">{address.phone}</span>
              </p>
              {order.shipping_methods?.[0]?.name && (
                <p className="mt-2 text-nuit/60">{order.shipping_methods[0].name}</p>
              )}
            </section>
          )}
          <section className="rounded-3xl bg-beige p-5">
            <h2 className="mb-2 font-semibold text-canari">{t.order.payment}</h2>
            <p className="text-nuit/80">{payment?.title ?? providerId}</p>
          </section>
          <section className="rounded-3xl bg-canari p-5 text-creme">
            <h2 className="mb-2 font-semibold">{t.order.nextTitle}</h2>
            <ol className="list-decimal ps-5 text-creme/85 leading-relaxed">
              {t.order.next.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center gap-y-3">
        <LocalizedClientLink href="/" className="rounded-full bg-canari px-8 py-3 text-sm font-semibold text-creme hover:bg-nuit">
          {t.order.backHome}
        </LocalizedClientLink>
        <LocalizedClientLink href="/contact" className="text-sm text-canari hover:underline">
          {t.order.help}
        </LocalizedClientLink>
      </div>
    </div>
  )
}
