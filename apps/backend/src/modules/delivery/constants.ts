/**
 * Statuts d'une livraison (partagés par le backend et le dashboard).
 *
 * pending → ready → shipped → delivered
 *                         ↘ failed → shipped (nouvelle tentative) / returned
 * Une livraison peut être annulée tant qu'elle n'est pas livrée.
 */
export const DELIVERY_STATUSES = [
  "pending",
  "ready",
  "shipped",
  "delivered",
  "failed",
  "returned",
  "cancelled",
] as const;

export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  pending: "À préparer",
  ready: "Prête (attend le livreur)",
  shipped: "En cours de livraison",
  delivered: "Livrée",
  failed: "Échec de livraison",
  returned: "Retournée",
  cancelled: "Annulée",
};

/** Changements de statut autorisés. */
export const DELIVERY_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  pending: ["ready", "shipped", "cancelled"],
  ready: ["pending", "shipped", "cancelled"],
  shipped: ["delivered", "failed", "returned"],
  failed: ["shipped", "returned", "cancelled"],
  delivered: [],
  returned: [],
  cancelled: [],
};

export type DeliveryHistoryEntry = {
  status: DeliveryStatus;
  at: string;
  note?: string | null;
  by?: string | null;
};
