import { Metadata } from "next"
import { redirect } from "next/navigation"

import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getI18n } from "@lib/i18n/server"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.checkout.title, robots: { index: false } }
}

export default async function Checkout(props: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ step?: string }>
}) {
  const [{ countryCode }, { step }] = await Promise.all([props.params, props.searchParams])
  const cart = await retrieveCart()

  if (!cart?.items?.length) {
    redirect(`/${countryCode}/cart`)
  }

  const customer = await retrieveCustomer()

  return (
    <div className="content-container grid grid-cols-1 small:grid-cols-[1fr_400px] gap-10 small:gap-16 py-10">
      <CheckoutForm cart={cart} customer={customer} requestedStep={step} />
      <CheckoutSummary cart={cart} />
    </div>
  )
}
