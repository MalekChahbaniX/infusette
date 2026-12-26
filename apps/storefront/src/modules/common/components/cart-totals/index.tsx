"use client"

import { useI18n } from "@lib/i18n/client"
import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
    shipping_methods?: unknown[] | null
  }
  /** Libellé de la ligne total (ex. « Total à payer à la livraison »). */
  totalLabel?: string
}

const CartTotals: React.FC<CartTotalsProps> = ({ totals, totalLabel }) => {
  const { t } = useI18n()
  const {
    currency_code,
    total,
    tax_total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
    shipping_methods,
  } = totals
  const money = (amount?: number | null) =>
    convertToLocale({ amount: amount ?? 0, currency_code })
  const hasShipping = (shipping_methods?.length ?? 0) > 0

  return (
    <div className="flex flex-col gap-y-2 text-sm text-nuit/75">
      <div className="flex items-center justify-between">
        <span>{t.cart.subtotal}</span>
        <span data-testid="cart-subtotal" data-value={item_subtotal || 0}>
          {money(item_subtotal)}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span>{t.cart.shipping}</span>
        <span data-testid="cart-shipping" data-value={shipping_subtotal || 0}>
          {hasShipping ? money(shipping_subtotal) : <span className="text-xs text-nuit/50">{t.cart.shippingLater}</span>}
        </span>
      </div>
      {!!discount_subtotal && (
        <div className="flex items-center justify-between text-canari">
          <span>{t.cart.discount}</span>
          <span data-testid="cart-discount" data-value={discount_subtotal}>
            − {money(discount_subtotal)}
          </span>
        </div>
      )}
      {!!tax_total && (
        <div className="flex items-center justify-between">
          <span>TVA</span>
          <span data-testid="cart-taxes" data-value={tax_total}>
            {money(tax_total)}
          </span>
        </div>
      )}
      <div className="mt-2 flex items-center justify-between border-t border-canari/15 pt-4 text-base font-semibold text-nuit">
        <span>{totalLabel ?? t.cart.total}</span>
        <span className="text-xl text-canari" data-testid="cart-total" data-value={total || 0}>
          {money(total)}
        </span>
      </div>
    </div>
  )
}

export default CartTotals
