import { HttpTypes } from "@medusajs/types"

import { getI18n } from "@lib/i18n/server"
import LineItems from "@modules/cart/components/line-items"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default async function CartTemplate({
  cart,
}: {
  cart: HttpTypes.StoreCart | null
  customer?: HttpTypes.StoreCustomer | null
}) {
  const { t } = await getI18n()

  if (!cart?.items?.length) {
    return (
      <div className="content-container flex flex-col items-center gap-y-4 py-24 text-center" data-testid="empty-cart-message">
        <h1 className="text-3xl font-semibold text-canari">{t.cart.empty}</h1>
        <p className="max-w-md text-nuit/70">{t.cart.emptyText}</p>
        <LocalizedClientLink href="/store" className="mt-4 rounded-full bg-canari px-8 py-3 text-sm font-semibold text-creme hover:bg-nuit">
          {t.cart.explore}
        </LocalizedClientLink>
      </div>
    )
  }

  return (
    <div className="content-container py-10 small:py-14" data-testid="cart-container">
      <h1 className="mb-8 text-3xl small:text-4xl font-semibold text-canari">{t.cart.title}</h1>
      <div className="grid grid-cols-1 small:grid-cols-[1fr_380px] gap-10 small:gap-16">
        <div className="rounded-3xl bg-white px-6 py-2">
          <LineItems cart={cart} />
        </div>
        <aside className="flex flex-col gap-y-6 rounded-3xl bg-white p-6 self-start small:sticky small:top-28">
          <h2 className="text-lg font-semibold text-canari">{t.cart.summary}</h2>
          <DiscountCode cart={cart} />
          <CartTotals totals={cart} />
          <LocalizedClientLink
            href="/checkout"
            className="flex h-12 items-center justify-center rounded-full bg-canari text-base font-semibold text-creme hover:bg-nuit"
            data-testid="checkout-button"
          >
            {t.cart.checkout}
          </LocalizedClientLink>
          <p className="text-center text-xs text-nuit/55">{t.cart.guestNote}</p>
          <LocalizedClientLink href="/store" className="text-center text-sm text-canari hover:underline">
            {t.cart.continueShopping}
          </LocalizedClientLink>
        </aside>
      </div>
    </div>
  )
}
