import type { MedusaContainer } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

import { DELIVERY_MODULE } from "../modules/delivery";
import type DeliveryModuleService from "../modules/delivery/service";
import { GOUVERNORAT_NAMES } from "./gouvernorats";

/** Fuseau de la boutique : les jours et mois des statistiques sont en heure de Tunis. */
export const SHOP_TIMEZONE = "Africa/Tunis";
const DAY_MS = 86_400_000;

export type Period = { from: Date; to: Date };

/**
 * Période demandée (`from` / `to` au format AAAA-MM-JJ, bornes incluses).
 * Par défaut : les 30 derniers jours.
 */
export function parsePeriod(query: Record<string, unknown>): Period {
  const parse = (value: unknown) =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00+01:00`) : null;
  const to = parse(query.to) ?? new Date(new Date().toISOString().slice(0, 10) + "T00:00:00+01:00");
  const from = parse(query.from) ?? new Date(to.getTime() - 29 * DAY_MS);
  const end = new Date(to.getTime() + DAY_MS); // jour de fin inclus
  return from < end ? { from, to: end } : { from: to, to: new Date(from.getTime() + DAY_MS) };
}

export const previousPeriod = ({ from, to }: Period): Period => ({
  from: new Date(from.getTime() - (to.getTime() - from.getTime())),
  to: from,
});

export const dayKey = (date: Date | string) =>
  new Date(date).toLocaleDateString("en-CA", { timeZone: SHOP_TIMEZONE });

const ORDER_FIELDS = [
  "id",
  "display_id",
  "created_at",
  "status",
  "email",
  "locale",
  "currency_code",
  "item_subtotal",
  "shipping_total",
  "discount_total",
  "total",
  "items.product_id",
  "items.product_title",
  "items.variant_title",
  "items.quantity",
  "items.total",
  "shipping_methods.name",
  "shipping_address.first_name",
  "shipping_address.last_name",
  "shipping_address.phone",
  "shipping_address.city",
  "shipping_address.province",
  "payment_collections.payments.provider_id",
];

export type ReportOrder = {
  id: string;
  display_id: number;
  created_at: string;
  status: string;
  email: string | null;
  locale: string | null;
  item_subtotal: number;
  shipping_total: number;
  discount_total: number;
  total: number;
  customer_name: string;
  phone: string | null;
  city: string | null;
  gouvernorat: string;
  shipping_method: string | null;
  payment: string;
  items: { product_id: string | null; title: string; quantity: number; total: number }[];
};

const PAYMENT_LABELS: Record<string, string> = {
  pp_cod_cod: "Paiement à la livraison",
  pp_system_default: "Manuel",
};

/** Commandes passées pendant la période (les annulées comprises, filtrées ensuite). */
export async function listOrdersInPeriod(
  container: MedusaContainer,
  { from, to }: Period
): Promise<ReportOrder[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const { data } = await query.graph({
    entity: "order",
    fields: ORDER_FIELDS,
    filters: { created_at: { $gte: from, $lt: to } },
    pagination: { order: { created_at: "ASC" } },
  });

  return data.map((o) => {
    const address = o.shipping_address;
    const provider = o.payment_collections?.flatMap((pc) => pc?.payments ?? [])[0]?.provider_id ?? "";
    return {
      id: o.id,
      display_id: Number(o.display_id ?? 0),
      created_at: String(o.created_at),
      status: String(o.status),
      email: o.email ?? null,
      locale: o.locale ?? null,
      item_subtotal: Number(o.item_subtotal ?? 0),
      shipping_total: Number(o.shipping_total ?? 0),
      discount_total: Number(o.discount_total ?? 0),
      total: Number(o.total ?? 0),
      customer_name: [address?.first_name, address?.last_name].filter(Boolean).join(" "),
      phone: address?.phone ?? null,
      city: address?.city ?? null,
      gouvernorat: GOUVERNORAT_NAMES[address?.province ?? ""]?.fr ?? address?.province ?? "Inconnu",
      shipping_method: o.shipping_methods?.[0]?.name ?? null,
      payment: PAYMENT_LABELS[provider] ?? (provider || "—"),
      items: (o.items ?? []).filter(Boolean).map((i) => ({
        product_id: i!.product_id ?? null,
        title: [i!.product_title, i!.variant_title].filter(Boolean).join(" — "),
        quantity: Number(i!.quantity ?? 0),
        total: Number(i!.total ?? 0),
      })),
    };
  });
}

export const deliveryService = (container: MedusaContainer): DeliveryModuleService =>
  container.resolve(DELIVERY_MODULE);
