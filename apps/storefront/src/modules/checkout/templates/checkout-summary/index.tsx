import { HttpTypes } from "@medusajs/types"

import { getI18n } from "@lib/i18n/server"
import LineItems from "@modules/cart/components/line-items"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"

export default async function CheckoutSummary({ cart }: { cart: HttpTypes.StoreCart }) {
  const { t } = await getI18n()
  return (
    <aside className="flex flex-col gap-y-6 rounded-3xl bg-white p-6 small:sticky small:top-8 self-start">
      <h2 className="text-lg font-semibold text-canari">{t.cart.inYourCart}</h2>
      <LineItems cart={cart} editable={false} />
      <DiscountCode cart={cart} />
      <CartTotals totals={cart} />
    </aside>
  )
}
