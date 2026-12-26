"use client"

import { useParams } from "next/navigation"
import { useActionState } from "react"

import { saveDeliveryAndPayment } from "@lib/data/checkout"
import { useI18n } from "@lib/i18n/client"
import { convertToLocale } from "@lib/util/money"
import { clx } from "@modules/common/components/ui"
import { SubmitButton } from "../submit-button"

export type DeliveryOption = {
  id: string
  name: string
  description?: string | null
  amount: number
}

type Props = {
  options: DeliveryOption[]
  providers: string[]
  currencyCode: string
  selectedOptionId?: string
  selectedProviderId?: string
}

const radioCard =
  "flex cursor-pointer items-center gap-x-4 rounded-2xl border border-canari/20 bg-white p-4 transition hover:border-canari has-[:checked]:border-canari has-[:checked]:ring-2 has-[:checked]:ring-canari/20"

/** Étape 2 : choix du transporteur (tarif selon le gouvernorat) et du paiement. */
export default function DeliveryPaymentForm({
  options,
  providers,
  currencyCode,
  selectedOptionId,
  selectedProviderId,
}: Props) {
  const { t } = useI18n()
  const { countryCode } = useParams<{ countryCode: string }>()
  const [state, formAction] = useActionState(saveDeliveryAndPayment, null)

  const defaultOption = selectedOptionId ?? (options.length === 1 ? options[0].id : undefined)
  const defaultProvider = selectedProviderId ?? providers[0]

  return (
    <form action={formAction} className="flex flex-col gap-y-8">
      <input type="hidden" name="country_code" value={countryCode} />

      <fieldset className="flex flex-col gap-y-3">
        <legend className="mb-4 text-lg font-semibold text-canari">{t.checkout.deliveryTitle}</legend>
        {options.length === 0 && <p className="text-sm text-pack-selfcare">{t.checkout.noDelivery}</p>}
        {options.map((option) => (
          <label key={option.id} className={radioCard} data-testid="delivery-option-radio">
            <input
              type="radio"
              name="shipping_option_id"
              value={option.id}
              defaultChecked={option.id === defaultOption}
              className="h-4 w-4 accent-canari"
              required
            />
            <span className="flex flex-1 flex-col">
              <span className="font-semibold text-nuit">{option.name}</span>
              {option.description && <span className="text-sm text-nuit/60">{option.description}</span>}
            </span>
            <span className="font-semibold text-canari whitespace-nowrap">
              {convertToLocale({ amount: option.amount, currency_code: currencyCode })}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-y-3">
        <legend className="mb-4 text-lg font-semibold text-canari">{t.checkout.paymentTitle}</legend>
        {providers.map((providerId) => {
          const info = t.checkout.payments[providerId]
          return (
            <label key={providerId} className={radioCard} data-testid="payment-option-radio">
              <input
                type="radio"
                name="provider_id"
                value={providerId}
                defaultChecked={providerId === defaultProvider}
                className="h-4 w-4 accent-canari"
                required
              />
              <span className="flex flex-1 flex-col">
                <span className="font-semibold text-nuit">{info?.title ?? providerId}</span>
                {info?.text && <span className="text-sm text-nuit/60">{info.text}</span>}
              </span>
            </label>
          )
        })}
      </fieldset>

      {state?.error && (
        <p role="alert" className={clx("rounded-xl bg-pack-selfcare/10 px-4 py-3 text-sm text-pack-selfcare")}>
          {state.error}
        </p>
      )}

      <SubmitButton
        className="h-12 !rounded-full !bg-canari hover:!bg-nuit text-base self-stretch small:self-start small:px-10"
        data-testid="submit-delivery-option-button"
      >
        {t.checkout.continueToReview}
      </SubmitButton>
    </form>
  )
}
