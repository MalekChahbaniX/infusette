"use client"

import { HttpTypes } from "@medusajs/types"
import { useParams } from "next/navigation"
import { useActionState } from "react"

import { saveCheckoutAddress, type AddressFormState } from "@lib/data/checkout"
import { GOUVERNORATS } from "@lib/gouvernorats"
import { useI18n } from "@lib/i18n/client"
import Field, { fieldClass } from "../field"
import { SubmitButton } from "../submit-button"

/** Étape 1 : contact + adresse tunisienne (gouvernorat, délégation, téléphone). */
export default function AddressForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart
  customer: HttpTypes.StoreCustomer | null
}) {
  const { t, lang } = useI18n()
  const { countryCode } = useParams<{ countryCode: string }>()
  // Adresse du panier si déjà saisie, sinon la première adresse enregistrée du compte.
  const address = cart.shipping_address?.address_1
    ? cart.shipping_address
    : (customer?.addresses?.[0] ?? cart.shipping_address)

  const initial: AddressFormState = {
    values: {
      first_name: address?.first_name ?? customer?.first_name ?? "",
      last_name: address?.last_name ?? customer?.last_name ?? "",
      phone: (address?.phone ?? customer?.phone ?? "").replace(/^\+216\s?/, ""),
      email: cart.email ?? customer?.email ?? "",
      address_1: address?.address_1 ?? "",
      address_2: address?.address_2 ?? "",
      province: address?.province ?? "",
      city: address?.city ?? "",
      postal_code: address?.postal_code ?? "",
      note: String((cart.metadata as Record<string, unknown> | null)?.delivery_note ?? ""),
    },
  }

  const [state, formAction] = useActionState(saveCheckoutAddress, initial)
  const values = state?.values ?? initial.values
  const gouvernorats = [...GOUVERNORATS].sort((a, b) => a[lang].localeCompare(b[lang], lang))

  // `key` : remonte le formulaire avec les valeurs saisies après une erreur
  // (React réinitialise les champs non contrôlés après une action).
  return (
    <form action={formAction} key={JSON.stringify(values)} className="flex flex-col gap-y-8" noValidate>
      <input type="hidden" name="country_code" value={countryCode} />

      <fieldset className="grid grid-cols-1 small:grid-cols-2 gap-4">
        <legend className="mb-4 text-lg font-semibold text-canari">{t.checkout.contact}</legend>
        <Field label={t.checkout.firstName} name="first_name" required autoComplete="given-name" defaultValue={values.first_name} data-testid="shipping-first-name-input" />
        <Field label={t.checkout.lastName} name="last_name" required autoComplete="family-name" defaultValue={values.last_name} data-testid="shipping-last-name-input" />
        <Field label={t.checkout.phone} name="phone" hint={t.checkout.phoneHint}>
          <div className="flex" dir="ltr">
            <span className="flex items-center rounded-s-xl border border-e-0 border-canari/20 bg-beige px-3 text-sm text-nuit/70">+216</span>
            <input
              id="field-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              required
              defaultValue={values.phone}
              placeholder="22 123 456"
              className={`${fieldClass} rounded-s-none`}
              data-testid="shipping-phone-input"
            />
          </div>
        </Field>
        <Field label={t.checkout.email} name="email" type="email" required autoComplete="email" hint={t.checkout.emailHint} defaultValue={values.email} dir="ltr" data-testid="shipping-email-input" />
      </fieldset>

      <fieldset className="grid grid-cols-1 small:grid-cols-2 gap-4">
        <legend className="mb-4 text-lg font-semibold text-canari">{t.checkout.deliveryAddress}</legend>
        <Field label={t.checkout.gouvernorat} name="province" required>
          <select
            id="field-province"
            name="province"
            required
            defaultValue={values.province}
            className={fieldClass}
            data-testid="shipping-province-select"
          >
            <option value="" disabled>
              {t.checkout.chooseGouvernorat}
            </option>
            {gouvernorats.map((g) => (
              <option key={g.code} value={g.code}>
                {g[lang]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.checkout.city} name="city" required autoComplete="address-level2" defaultValue={values.city} data-testid="shipping-city-input" />
        <Field label={t.checkout.address} name="address_1" required autoComplete="address-line1" placeholder={t.checkout.addressPlaceholder} defaultValue={values.address_1} className="small:col-span-2" data-testid="shipping-address-input" />
        <Field label={t.checkout.address2} name="address_2" autoComplete="address-line2" placeholder={t.checkout.address2Placeholder} defaultValue={values.address_2} />
        <Field label={t.checkout.postalCode} name="postal_code" inputMode="numeric" maxLength={4} autoComplete="postal-code" defaultValue={values.postal_code} data-testid="shipping-postal-code-input" />
        <Field label={t.checkout.note} name="note" className="small:col-span-2">
          <textarea
            id="field-note"
            name="note"
            rows={2}
            maxLength={500}
            defaultValue={values.note}
            className={`${fieldClass} h-auto py-3`}
          />
        </Field>
      </fieldset>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-pack-selfcare/10 px-4 py-3 text-sm text-pack-selfcare" data-testid="address-error-message">
          {state.error}
        </p>
      )}

      <SubmitButton className="h-12 !rounded-full !bg-canari hover:!bg-nuit text-base self-stretch small:self-start small:px-10" data-testid="submit-address-button">
        {t.checkout.continueToDelivery}
      </SubmitButton>
    </form>
  )
}
