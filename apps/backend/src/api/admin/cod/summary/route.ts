import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";

import { deliveryService } from "../../helpers";

type Row = {
  key: string;
  label: string;
  type: "courier" | "company" | "none";
  in_transit: { count: number; amount: number };
  to_remit: { count: number; amount: number };
};

/**
 * GET /admin/cod/summary — rapprochement du paiement à la livraison :
 * par livreur (ou société si aucun livreur), argent en route et argent encaissé
 * pas encore reversé à Infusette, avec la liste des livraisons à reverser.
 */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const deliveries = await deliveryService(req).listDeliveries(
    { cod_remitted_at: null, status: ["shipped", "failed", "delivered"] },
    { relations: ["company", "courier"], order: { cod_collected_at: "ASC" }, take: null }
  );

  const rows = new Map<string, Row>();
  const pending: typeof deliveries = [];
  let totalToRemit = 0;
  let totalInTransit = 0;

  for (const d of deliveries) {
    const amount = Number(d.cod_amount);
    if (!amount) continue;
    const key = d.courier?.id ?? d.company?.id ?? "none";
    const row = rows.get(key) ?? {
      key,
      label: d.courier
        ? `${d.courier.name}${d.company ? ` (${d.company.name})` : ""}`
        : d.company?.name ?? "Non assignée",
      type: d.courier ? "courier" : d.company ? "company" : "none",
      in_transit: { count: 0, amount: 0 },
      to_remit: { count: 0, amount: 0 },
    };
    if (d.status === "delivered" && d.cod_collected_at) {
      row.to_remit.count += 1;
      row.to_remit.amount += amount;
      totalToRemit += amount;
      pending.push(d);
    } else if (d.status !== "delivered") {
      row.in_transit.count += 1;
      row.in_transit.amount += amount;
      totalInTransit += amount;
    }
    rows.set(key, row);
  }

  res.json({
    totals: { to_remit: totalToRemit, in_transit: totalInTransit },
    rows: [...rows.values()].sort((a, b) => b.to_remit.amount - a.to_remit.amount),
    to_remit: pending,
  });
}
