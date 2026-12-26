import {
  DELIVERY_STATUS_LABELS,
  DELIVERY_TRANSITIONS,
  type DeliveryHistoryEntry,
  type DeliveryStatus,
} from "../../modules/delivery/constants"
import { sdk } from "./sdk"

export { DELIVERY_STATUS_LABELS, DELIVERY_TRANSITIONS }
export type { DeliveryStatus }

export type Company = {
  id: string
  name: string
  code: string
  contact_name: string | null
  phone: string | null
  email: string | null
  tracking_url: string | null
  is_active: boolean
  notes: string | null
}

export type Courier = {
  id: string
  name: string
  phone: string
  gouvernorats: string[] | null
  is_active: boolean
  notes: string | null
  company_id: string | null
  company?: Company | null
}

export type Delivery = {
  id: string
  order_id: string
  order_display_id: number
  status: DeliveryStatus
  customer_name: string
  phone: string | null
  gouvernorat: string | null
  city: string | null
  address: string | null
  postal_code: string | null
  delivery_note: string | null
  shipping_method: string | null
  items_summary: string | null
  cod_amount: number | string
  currency_code: string
  tracking_number: string | null
  attempts: number
  cod_collected_at: string | null
  cod_remitted_at: string | null
  cod_remittance_ref: string | null
  fulfillment_id: string | null
  history: { entries: DeliveryHistoryEntry[] } | null
  notes: string | null
  created_at: string
  company: Company | null
  courier: Courier | null
}

/** Couleurs des badges de statut (StatusBadge de @medusajs/ui). */
export const STATUS_COLORS: Record<DeliveryStatus, "grey" | "orange" | "blue" | "green" | "red" | "purple"> = {
  pending: "orange",
  ready: "purple",
  shipped: "blue",
  delivered: "green",
  failed: "red",
  returned: "red",
  cancelled: "grey",
}

/** Libellé des boutons de changement de statut. */
export const STATUS_ACTIONS: Record<DeliveryStatus, string> = {
  pending: "Remettre à préparer",
  ready: "Colis prêt",
  shipped: "Remis au livreur",
  delivered: "Livrée et encaissée",
  failed: "Échec (cliente absente…)",
  returned: "Retour reçu",
  cancelled: "Annuler la livraison",
}

export const formatTnd = (amount: number | string | null | undefined) =>
  new Intl.NumberFormat("fr-TN", { style: "currency", currency: "TND", minimumFractionDigits: 3 }).format(
    Number(amount ?? 0)
  )

export const formatDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
    : "—"

export const api = {
  deliveries: (params: Record<string, string | number | undefined>) =>
    sdk.client.fetch<{ deliveries: Delivery[]; count: number }>("/admin/deliveries", {
      query: Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== "")),
    }),
  delivery: (id: string) => sdk.client.fetch<{ delivery: Delivery }>(`/admin/deliveries/${id}`),
  updateDelivery: (id: string, body: Record<string, unknown>) =>
    sdk.client.fetch<{ delivery: Delivery }>(`/admin/deliveries/${id}`, { method: "POST", body }),
  setStatus: (id: string, status: DeliveryStatus, note?: string) =>
    sdk.client.fetch<{ delivery: Delivery }>(`/admin/deliveries/${id}/status`, {
      method: "POST",
      body: { status, note: note || null },
    }),
  companies: () => sdk.client.fetch<{ companies: Company[] }>("/admin/delivery-companies"),
  saveCompany: (id: string | null, body: Record<string, unknown>) =>
    sdk.client.fetch(id ? `/admin/delivery-companies/${id}` : "/admin/delivery-companies", {
      method: "POST",
      body,
    }),
  deleteCompany: (id: string) => sdk.client.fetch(`/admin/delivery-companies/${id}`, { method: "DELETE" }),
  couriers: () => sdk.client.fetch<{ couriers: Courier[] }>("/admin/couriers"),
  saveCourier: (id: string | null, body: Record<string, unknown>) =>
    sdk.client.fetch(id ? `/admin/couriers/${id}` : "/admin/couriers", { method: "POST", body }),
  deleteCourier: (id: string) => sdk.client.fetch(`/admin/couriers/${id}`, { method: "DELETE" }),
  codSummary: () =>
    sdk.client.fetch<{
      totals: { to_remit: number; in_transit: number }
      rows: {
        key: string
        label: string
        type: string
        in_transit: { count: number; amount: number }
        to_remit: { count: number; amount: number }
      }[]
      to_remit: Delivery[]
    }>("/admin/cod/summary"),
  remit: (ids: string[], reference?: string) =>
    sdk.client.fetch<{ count: number }>("/admin/cod/remit", {
      method: "POST",
      body: { ids, reference: reference || null },
    }),
}

/** Message d'erreur lisible renvoyé par l'API. */
export const errorMessage = (error: unknown) =>
  (error as { message?: string })?.message ?? "Une erreur est survenue."
