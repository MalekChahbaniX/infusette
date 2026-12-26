import "server-only"

import { sdk } from "@lib/config"

export type DeliveryRates = {
  currency_code: string
  zones: {
    name: string
    gouvernorats: string[]
    rates: { carrier: string; code: string | null; price: number }[]
  }[]
}

/** Tarifs par zone (configuration Medusa), relus toutes les 5 minutes. */
export async function getDeliveryRates(): Promise<DeliveryRates | null> {
  return sdk.client
    .fetch<DeliveryRates>("/store/delivery-rates", {
      method: "GET",
      next: { revalidate: 300, tags: ["delivery-rates"] },
      cache: "force-cache",
    })
    .catch(() => null)
}
