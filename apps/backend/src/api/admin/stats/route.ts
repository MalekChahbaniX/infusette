import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";

import {
  dayKey,
  deliveryService,
  listOrdersInPeriod,
  parsePeriod,
  previousPeriod,
  type ReportOrder,
} from "../../../lib/reports";

const DAY_MS = 86_400_000;

const summarize = (orders: ReportOrder[]) => {
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  return {
    revenue,
    orders: orders.length,
    average_order: orders.length ? revenue / orders.length : 0,
    items_sold: orders.reduce((s, o) => s + o.items.reduce((n, i) => n + i.quantity, 0), 0),
    customers: new Set(orders.map((o) => o.email ?? o.phone ?? o.id)).size,
    shipping: orders.reduce((s, o) => s + o.shipping_total, 0),
    discounts: orders.reduce((s, o) => s + o.discount_total, 0),
  };
};

const groupSum = <K extends string>(
  orders: ReportOrder[],
  key: (o: ReportOrder) => K
): { key: K; orders: number; revenue: number }[] => {
  const map = new Map<K, { key: K; orders: number; revenue: number }>();
  for (const o of orders) {
    const k = key(o);
    const row = map.get(k) ?? { key: k, orders: 0, revenue: 0 };
    row.orders += 1;
    row.revenue += o.total;
    map.set(k, row);
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
};

/**
 * GET /admin/stats?from=AAAA-MM-JJ&to=AAAA-MM-JJ
 * Ventes (hors commandes annulées), comparaison avec la période précédente,
 * produits, gouvernorats, paiement, langue et performance des livraisons.
 */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const period = parsePeriod(req.query);
  const previous = previousPeriod(period);

  const [allOrders, previousOrders] = await Promise.all([
    listOrdersInPeriod(req.scope, period),
    listOrdersInPeriod(req.scope, previous),
  ]);
  const orders = allOrders.filter((o) => o.status !== "canceled");
  const canceled = allOrders.length - orders.length;

  // Série temporelle : par jour jusqu'à 92 jours, sinon par mois.
  const days = Math.round((period.to.getTime() - period.from.getTime()) / DAY_MS);
  const byMonth = days > 92;
  const bucketOf = (date: Date | string) => (byMonth ? dayKey(date).slice(0, 7) : dayKey(date));
  const buckets = new Map<string, { date: string; revenue: number; orders: number }>();
  for (let t = period.from.getTime(); t < period.to.getTime(); t += DAY_MS) {
    const k = bucketOf(new Date(t + DAY_MS / 2));
    if (!buckets.has(k)) buckets.set(k, { date: k, revenue: 0, orders: 0 });
  }
  for (const o of orders) {
    const b = buckets.get(bucketOf(o.created_at));
    if (b) {
      b.revenue += o.total;
      b.orders += 1;
    }
  }

  const products = new Map<string, { title: string; quantity: number; revenue: number }>();
  for (const o of orders) {
    for (const i of o.items) {
      const k = i.product_id ?? i.title;
      const row = products.get(k) ?? { title: i.title.split(" — ")[0], quantity: 0, revenue: 0 };
      row.quantity += i.quantity;
      row.revenue += i.total;
      products.set(k, row);
    }
  }

  // Livraisons créées pendant la période.
  const deliveries = await deliveryService(req.scope).listDeliveries(
    { created_at: { $gte: period.from, $lt: period.to } },
    { relations: ["company"], take: null }
  );
  const byStatus: Record<string, number> = {};
  const companies = new Map<string, { name: string; total: number; delivered: number; failed: number; hours: number[] }>();
  const deliveryHours: number[] = [];
  for (const d of deliveries) {
    byStatus[d.status] = (byStatus[d.status] ?? 0) + 1;
    const entries = ((d.history as { entries?: { status: string; at: string }[] })?.entries ?? []);
    const deliveredAt = entries.find((e) => e.status === "delivered")?.at;
    const hours = deliveredAt
      ? (new Date(deliveredAt).getTime() - new Date(d.created_at).getTime()) / 3_600_000
      : null;
    if (hours !== null) deliveryHours.push(hours);
    const name = d.company?.name ?? "Sans société";
    const row = companies.get(name) ?? { name, total: 0, delivered: 0, failed: 0, hours: [] };
    row.total += 1;
    if (d.status === "delivered") row.delivered += 1;
    if (d.status === "returned" || d.status === "failed") row.failed += 1;
    if (hours !== null) row.hours.push(hours);
    companies.set(name, row);
  }
  const avg = (values: number[]) => (values.length ? values.reduce((s, v) => s + v, 0) / values.length : null);
  const finished = (byStatus.delivered ?? 0) + (byStatus.returned ?? 0) + (byStatus.failed ?? 0);

  res.json({
    period: { from: dayKey(period.from), to: dayKey(new Date(period.to.getTime() - 1)), granularity: byMonth ? "month" : "day" },
    previous_period: { from: dayKey(previous.from), to: dayKey(new Date(previous.to.getTime() - 1)) },
    summary: { ...summarize(orders), canceled },
    previous: summarize(previousOrders.filter((o) => o.status !== "canceled")),
    series: [...buckets.values()],
    top_products: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10),
    gouvernorats: groupSum(orders, (o) => o.gouvernorat),
    payments: groupSum(orders, (o) => o.payment),
    languages: groupSum(orders, (o) => (o.locale?.startsWith("ar") ? "Arabe" : "Français")),
    shipping_methods: groupSum(orders, (o) => o.shipping_method ?? "—"),
    deliveries: {
      total: deliveries.length,
      by_status: byStatus,
      success_rate: finished ? (byStatus.delivered ?? 0) / finished : null,
      average_hours: avg(deliveryHours),
      companies: [...companies.values()].map(({ hours, ...row }) => ({
        ...row,
        success_rate: row.delivered + row.failed ? row.delivered / (row.delivered + row.failed) : null,
        average_hours: avg(hours),
      })),
    },
  });
}
