import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { MedusaError } from "@medusajs/framework/utils";

import { DELIVERY_STATUS_LABELS, type DeliveryStatus } from "../../../../modules/delivery/constants";
import { dayKey, deliveryService, listOrdersInPeriod, parsePeriod } from "../../../../lib/reports";

const ORDER_STATUS: Record<string, string> = {
  pending: "En cours",
  completed: "Terminée",
  canceled: "Annulée",
  archived: "Archivée",
  requires_action: "Action requise",
  draft: "Brouillon",
};

/** CSV pour Excel (français) : séparateur « ; », virgule décimale, BOM UTF-8. */
const toCsv = (header: string[], rows: (string | number | null | undefined)[][]) => {
  const cell = (v: string | number | null | undefined) => {
    if (v === null || v === undefined) return "";
    const s = typeof v === "number" ? String(v).replace(".", ",") : String(v);
    // Téléphone « +216 … » → « 00216 … » (sinon Excel le lit comme une formule).
    if (/^\+\d[\d ]+$/.test(s)) return `00${s.slice(1)}`;
    // Évite qu'Excel interprète une cellule comme une formule.
    const safe = /^[=+\-@]/.test(s) && !/^-?\d+(,\d+)?$/.test(s) ? `'${s}` : s;
    return /[;"\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return "﻿" + [header, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
};

/** Montant en dinars avec 3 décimales (« 53,000 »). */
const money = (value: number) => value.toFixed(3).replace(".", ",");

const dateTime = (value?: string | Date | null) =>
  value ? new Date(value).toLocaleString("fr-FR", { timeZone: "Africa/Tunis" }) : "";

/**
 * GET /admin/exports/:type?from=&to= — type : orders | deliveries | customers.
 * Fichier CSV téléchargeable (ouvrable dans Excel / LibreOffice / Google Sheets).
 */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const period = parsePeriod(req.query);
  const suffix = `${dayKey(period.from)}_${dayKey(new Date(period.to.getTime() - 1))}`;
  let csv: string;

  switch (req.params.type) {
    case "orders": {
      const orders = await listOrdersInPeriod(req.scope, period);
      const deliveries = await deliveryService(req.scope).listDeliveries(
        { order_id: orders.map((o) => o.id) },
        { relations: ["company", "courier"], take: null }
      );
      const byOrder = new Map(deliveries.map((d) => [d.order_id, d]));
      csv = toCsv(
        ["N°", "Date", "Statut", "Cliente", "Email", "Téléphone", "Gouvernorat", "Ville", "Articles",
         "Sous-total (DT)", "Réduction (DT)", "Livraison (DT)", "Total (DT)", "Paiement", "Mode de livraison",
         "Statut livraison", "Société", "Livreur"],
        orders.map((o) => {
          const d = byOrder.get(o.id);
          return [
            o.display_id, dateTime(o.created_at), ORDER_STATUS[o.status] ?? o.status, o.customer_name, o.email,
            o.phone, o.gouvernorat, o.city, o.items.map((i) => `${i.quantity} × ${i.title}`).join(" | "),
            money(o.item_subtotal), money(o.discount_total), money(o.shipping_total), money(o.total), o.payment, o.shipping_method,
            d ? DELIVERY_STATUS_LABELS[d.status as DeliveryStatus] : "", d?.company?.name, d?.courier?.name,
          ];
        })
      );
      break;
    }
    case "deliveries": {
      const deliveries = await deliveryService(req.scope).listDeliveries(
        { created_at: { $gte: period.from, $lt: period.to } },
        { relations: ["company", "courier"], order: { created_at: "ASC" }, take: null }
      );
      csv = toCsv(
        ["Commande", "Créée le", "Statut", "Cliente", "Téléphone", "Gouvernorat", "Ville", "Société", "Livreur",
         "N° de suivi", "Tentatives", "À encaisser (DT)", "Encaissé le", "Reversé le", "Référence versement"],
        deliveries.map((d) => [
          d.order_display_id, dateTime(d.created_at), DELIVERY_STATUS_LABELS[d.status as DeliveryStatus],
          d.customer_name, d.phone, d.gouvernorat, d.city, d.company?.name, d.courier?.name, d.tracking_number,
          d.attempts, money(Number(d.cod_amount)), dateTime(d.cod_collected_at), dateTime(d.cod_remitted_at),
          d.cod_remittance_ref,
        ])
      );
      break;
    }
    case "customers": {
      // Clientes ayant commandé pendant la période (comptes et invitées), regroupées par email.
      const orders = (await listOrdersInPeriod(req.scope, period)).filter((o) => o.status !== "canceled");
      const customers = new Map<string, { name: string; email: string | null; phone: string | null; gouvernorat: string; orders: number; spent: number; first: string; last: string }>();
      for (const o of orders) {
        const key = (o.email ?? o.phone ?? o.id).toLowerCase();
        const c = customers.get(key) ?? { name: o.customer_name, email: o.email, phone: o.phone, gouvernorat: o.gouvernorat, orders: 0, spent: 0, first: o.created_at, last: o.created_at };
        c.orders += 1;
        c.spent += o.total;
        c.last = o.created_at;
        customers.set(key, c);
      }
      csv = toCsv(
        ["Nom", "Email", "Téléphone", "Gouvernorat", "Commandes", "Total dépensé (DT)", "Première commande", "Dernière commande"],
        [...customers.values()]
          .sort((a, b) => b.spent - a.spent)
          .map((c) => [c.name, c.email, c.phone, c.gouvernorat, c.orders, money(c.spent), dateTime(c.first), dateTime(c.last)])
      );
      break;
    }
    default:
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Export inconnu : orders, deliveries ou customers.");
  }

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="infusette-${req.params.type}-${suffix}.csv"`);
  res.send(csv);
}
