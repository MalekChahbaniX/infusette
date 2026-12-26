"use server"

import { redirect } from "next/navigation"

import { GOUVERNORATS } from "@lib/gouvernorats"
import { getI18n } from "@lib/i18n/server"
import { normalizeTunisianPhone } from "@lib/util/phone"
import {
  initiatePaymentSession,
  placeOrder,
  retrieveCart,
  setShippingMethod,
  updateCart,
} from "./cart"

/**
 * Actions serveur du checkout Infusette (Tunisie, paiement à la livraison).
 * Toutes les données sont revalidées ici, côté serveur.
 */

export type AddressFormState = {
  error?: string
  values: Record<string, string>
} | null

const ADDRESS_FIELDS = [
  "first_name",
  "last_name",
  "phone",
  "email",
  "address_1",
  "address_2",
  "province",
  "city",
  "postal_code",
  "note",
] as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function saveCheckoutAddress(
  _prev: AddressFormState,
  formData: FormData
): Promise<AddressFormState> {
  const { t } = await getI18n()
  const countryCode = String(formData.get("country_code") || "tn")
  const values = Object.fromEntries(
    ADDRESS_FIELDS.map((field) => [field, String(formData.get(field) ?? "").trim()])
  ) as Record<(typeof ADDRESS_FIELDS)[number], string>

  const fail = (error: string): AddressFormState => ({ error, values })

  if (!values.first_name || !values.last_name || !values.address_1 || !values.city || !values.phone || !values.email) {
    return fail(t.checkout.errors.required)
  }
  if (!GOUVERNORATS.some((g) => g.code === values.province)) {
    return fail(t.checkout.errors.gouvernorat)
  }
  const phone = normalizeTunisianPhone(values.phone)
  if (!phone) {
    return fail(t.checkout.errors.phone)
  }
  if (!EMAIL_RE.test(values.email)) {
    return fail(t.checkout.errors.email)
  }
  if (values.postal_code && !/^\d{4}$/.test(values.postal_code)) {
    return fail(t.checkout.errors.postalCode)
  }

  const address = {
    first_name: values.first_name.slice(0, 100),
    last_name: values.last_name.slice(0, 100),
    address_1: values.address_1.slice(0, 255),
    address_2: values.address_2.slice(0, 255),
    city: values.city.slice(0, 100),
    province: values.province,
    postal_code: values.postal_code,
    country_code: "tn",
    phone,
  }

  try {
    await updateCart({
      email: values.email.toLowerCase().slice(0, 255),
      shipping_address: address,
      // Paiement à la livraison : la facturation reprend l'adresse de livraison.
      billing_address: address,
      metadata: { delivery_note: values.note.slice(0, 500) },
    })
  } catch (error) {
    console.error("[checkout] address", error)
    return fail(t.checkout.errors.generic)
  }

  redirect(`/${countryCode}/checkout?step=delivery`)
}

export type StepFormState = { error?: string } | null

export async function saveDeliveryAndPayment(
  _prev: StepFormState,
  formData: FormData
): Promise<StepFormState> {
  const { t } = await getI18n()
  const countryCode = String(formData.get("country_code") || "tn")
  const optionId = String(formData.get("shipping_option_id") ?? "")
  const providerId = String(formData.get("provider_id") ?? "")

  if (!optionId) return { error: t.checkout.errors.delivery }
  if (!providerId) return { error: t.checkout.errors.payment }

  const cart = await retrieveCart()
  if (!cart) return { error: t.checkout.errors.cart }

  try {
    await setShippingMethod({ cartId: cart.id, shippingMethodId: optionId })
    const current = cart.payment_collection?.payment_sessions?.find(
      (session) => session.status === "pending"
    )
    if (current?.provider_id !== providerId) {
      const updated = await retrieveCart(cart.id)
      await initiatePaymentSession(updated ?? cart, { provider_id: providerId })
    }
  } catch (error) {
    console.error("[checkout] delivery/payment", error)
    return { error: t.checkout.errors.generic }
  }

  redirect(`/${countryCode}/checkout?step=review`)
}

export async function confirmOrder(
  _prev: StepFormState,
  _formData: FormData
): Promise<StepFormState> {
  const { t } = await getI18n()
  try {
    // placeOrder() redirige vers la page de confirmation en cas de succès.
    await placeOrder()
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) {
      throw error // redirection Next.js
    }
    console.error("[checkout] place order", error)
    return { error: t.checkout.errors.generic }
  }
  return { error: t.checkout.errors.generic }
}
