import { HttpTypes } from "@medusajs/types"

import { listCartShippingMethods } from "@lib/data/fulfillment"
import { getFeatures, isPaymentProviderEnabled } from "@lib/data/features"
import { listCartPaymentMethods } from "@lib/data/payment"
import { getI18n } from "@lib/i18n/server"
import AddressForm from "@modules/checkout/components/address-form"
import AddressSummary from "@modules/checkout/components/address-summary"
import DeliveryPaymentForm from "@modules/checkout/components/delivery-payment-form"
import Review from "@modules/checkout/components/review"
import StepsHeader, { type CheckoutStep } from "@modules/checkout/components/steps-header"

/**
 * Checkout Infusette en 3 étapes (`?step=`) :
 * coordonnées → livraison & paiement → confirmation.
 * Une étape n'est accessible que si les précédentes sont remplies.
 */
export default async function CheckoutForm({
  cart,
  customer,
  requestedStep,
}: {
  cart: HttpTypes.StoreCart
  customer: HttpTypes.StoreCustomer | null
  requestedStep?: string
}) {
  const hasAddress = !!cart.shipping_address?.address_1 && !!cart.email
  const session = cart.payment_collection?.payment_sessions?.find((s) => s.status === "pending")
  const hasDeliveryAndPayment = (cart.shipping_methods?.length ?? 0) > 0 && !!session

  let step: CheckoutStep = "address"
  if (hasAddress && requestedStep !== "address") {
    step = requestedStep === "review" && hasDeliveryAndPayment ? "review" : "delivery"
  }

  if (step === "address") {
    return (
      <div>
        <StepsHeader current="address" />
        <AddressForm cart={cart} customer={customer} />
      </div>
    )
  }

  if (step === "delivery") {
    const [shippingOptions, paymentProviders, features] = await Promise.all([
      listCartShippingMethods(cart.id),
      listCartPaymentMethods(cart.region?.id ?? ""),
      getFeatures(),
    ])
    const { t } = await getI18n()
    return (
      <div className="flex flex-col gap-y-8">
        <StepsHeader current="delivery" />
        <AddressSummary cart={cart} />
        <DeliveryPaymentForm
          currencyCode={cart.currency_code}
          options={(shippingOptions ?? []).map((option) => ({
            id: option.id,
            name: option.name,
            // Texte traduit par code transporteur ; sinon celui du dashboard.
            description: (() => {
              const type = option.type as { code?: string; description?: string } | undefined
              return (type?.code && t.checkout.carrierDescriptions[type.code]) || type?.description
            })(),
            amount: option.amount ?? 0,
          }))}
          providers={(paymentProviders ?? [])
            .map((p) => p.id)
            .filter((id) => isPaymentProviderEnabled(id, features))}
          selectedOptionId={cart.shipping_methods?.[0]?.shipping_option_id ?? undefined}
          selectedProviderId={session?.provider_id}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-y-8">
      <StepsHeader current="review" />
      <AddressSummary cart={cart} />
      <Review
        shippingName={cart.shipping_methods?.[0]?.name}
        providerId={session?.provider_id}
        total={cart.total ?? 0}
        currencyCode={cart.currency_code}
      />
    </div>
  )
}
