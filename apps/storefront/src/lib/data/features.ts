import "server-only"

import { sdk } from "@lib/config"

/**
 * Interrupteurs de la page « Fonctionnalités » du dashboard.
 * Relus au plus toutes les 30 s ; valeurs par défaut si le backend ne répond pas.
 */
export type Features = {
  maintenance_mode: boolean
  arabic_language: boolean
  symptom_search: boolean
  customer_accounts: boolean
  promo_codes: boolean
  order_confirmation_email: boolean
  payment_cod: boolean
  payment_konnect: boolean
  payment_flouci: boolean
}

export const DEFAULT_FEATURES: Features = {
  maintenance_mode: false,
  arabic_language: true,
  symptom_search: true,
  customer_accounts: true,
  promo_codes: true,
  order_confirmation_email: true,
  payment_cod: true,
  payment_konnect: false,
  payment_flouci: false,
}

export async function getFeatures(): Promise<Features> {
  return sdk.client
    .fetch<{ features: Partial<Features> }>("/store/features", {
      method: "GET",
      next: { revalidate: 30, tags: ["features"] },
      cache: "force-cache",
    })
    .then(({ features }) => ({ ...DEFAULT_FEATURES, ...features }))
    .catch(() => DEFAULT_FEATURES)
}

/** Le fournisseur de paiement est-il activé dans le dashboard ? */
export function isPaymentProviderEnabled(providerId: string, features: Features) {
  if (providerId.startsWith("pp_cod_")) return features.payment_cod
  if (providerId.startsWith("pp_konnect_")) return features.payment_konnect
  if (providerId.startsWith("pp_flouci_")) return features.payment_flouci
  return true
}
