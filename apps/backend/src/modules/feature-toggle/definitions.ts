/**
 * Fonctionnalités activables depuis le dashboard (page « Fonctionnalités »).
 *
 * Pour en ajouter une : ajouter une entrée ici, puis la lire avec
 * `featureToggleService.isEnabled("ma_cle")` (backend) ou `getFeatures()`
 * (storefront). Aucune migration n'est nécessaire.
 */
export const FEATURE_DEFINITIONS = [
  {
    key: "maintenance_mode",
    group: "Boutique",
    label: "Mode maintenance",
    description:
      "Ferme la boutique : le site affiche une page d'attente et aucune commande ne peut être passée.",
    default: false,
  },
  {
    key: "arabic_language",
    group: "Boutique",
    label: "Version arabe",
    description: "Affiche le bouton FR / عربي et permet de consulter la boutique en arabe.",
    default: true,
  },
  {
    key: "symptom_search",
    group: "Boutique",
    label: "Recherche par symptôme",
    description: "Recherche « Décrivez vos douleurs » et suggestions de symptômes.",
    default: true,
  },
  {
    key: "customer_accounts",
    group: "Clients",
    label: "Comptes clients",
    description:
      "Inscription et connexion des clientes. Désactivé : commande en invitée uniquement.",
    default: true,
  },
  {
    key: "promo_codes",
    group: "Clients",
    label: "Codes promo",
    description: "Champ « code promo » dans le panier et au paiement.",
    default: true,
  },
  {
    key: "order_confirmation_email",
    group: "Clients",
    label: "Email de confirmation de commande",
    description: "Envoie un email (FR/AR) à la cliente après chaque commande.",
    default: true,
  },
  {
    key: "payment_cod",
    group: "Paiement",
    label: "Paiement à la livraison",
    description: "La cliente paie en espèces au livreur.",
    default: true,
  },
  {
    key: "payment_konnect",
    group: "Paiement",
    label: "Konnect",
    description: "Paiement en ligne Konnect (disponible après configuration des clés API).",
    default: false,
  },
  {
    key: "payment_flouci",
    group: "Paiement",
    label: "Flouci",
    description: "Paiement en ligne Flouci (disponible après configuration des clés API).",
    default: false,
  },
] as const;

export type FeatureKey = (typeof FEATURE_DEFINITIONS)[number]["key"];

/** Fournisseur de paiement Medusa → interrupteur qui l'active. */
export const PAYMENT_PROVIDER_FEATURES: { prefix: string; key: FeatureKey }[] = [
  { prefix: "pp_cod_", key: "payment_cod" },
  { prefix: "pp_konnect_", key: "payment_konnect" },
  { prefix: "pp_flouci_", key: "payment_flouci" },
];

export const featureForPaymentProvider = (providerId: string): FeatureKey | undefined =>
  PAYMENT_PROVIDER_FEATURES.find((p) => providerId.startsWith(p.prefix))?.key;
