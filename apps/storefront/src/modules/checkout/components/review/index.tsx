"use client"

import { useActionState } from "react"

import { confirmOrder } from "@lib/data/checkout"
import { useI18n } from "@lib/i18n/client"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { SubmitButton } from "../submit-button"

/** Étape 3 : récapitulatif livraison/paiement et confirmation de la commande. */
export default function Review({
  shippingName,
  providerId,
  total,
  currencyCode,
}: {
  shippingName?: string
  providerId?: string
  total: number
  currencyCode: string
}) {
  const { t } = useI18n()
  const [state, formAction] = useActionState(confirmOrder, null)
  const payment = providerId ? t.checkout.payments[providerId] : undefined

  return (
    <form action={formAction} className="flex flex-col gap-y-6">
      <h2 className="text-lg font-semibold text-canari">{t.checkout.reviewTitle}</h2>
      <div className="grid grid-cols-1 small:grid-cols-2 gap-4 text-sm">
        <div className="flex items-start justify-between gap-4 rounded-2xl bg-beige p-5">
          <div>
            <span className="block font-semibold text-canari">{t.checkout.deliveryTitle}</span>
            <span className="text-nuit/80">{shippingName}</span>
          </div>
          <LocalizedClientLink href="/checkout?step=delivery" className="font-semibold text-canari hover:underline">
            {t.checkout.edit}
          </LocalizedClientLink>
        </div>
        <div className="flex items-start justify-between gap-4 rounded-2xl bg-beige p-5">
          <div>
            <span className="block font-semibold text-canari">{t.checkout.paymentTitle}</span>
            <span className="text-nuit/80">{payment?.title ?? providerId}</span>
          </div>
          <LocalizedClientLink href="/checkout?step=delivery" className="font-semibold text-canari hover:underline">
            {t.checkout.edit}
          </LocalizedClientLink>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-canari/20 bg-white p-5">
        <span className="font-semibold text-nuit">{t.checkout.payOnDelivery}</span>
        <span className="text-xl font-semibold text-canari" data-testid="review-total">
          {convertToLocale({ amount: total, currency_code: currencyCode })}
        </span>
      </div>

      <p className="text-sm text-nuit/60">{t.checkout.reviewText}</p>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-pack-selfcare/10 px-4 py-3 text-sm text-pack-selfcare">
          {state.error}
        </p>
      )}

      <SubmitButton
        className="h-12 !rounded-full !bg-canari hover:!bg-nuit text-base self-stretch small:self-start small:px-10"
        data-testid="submit-order-button"
      >
        {t.checkout.placeOrder}
      </SubmitButton>
    </form>
  )
}
