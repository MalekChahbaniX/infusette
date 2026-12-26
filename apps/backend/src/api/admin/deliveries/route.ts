import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";

import { DELIVERY_STATUSES, type DeliveryStatus } from "../../../modules/delivery/constants";
import { deliveryService } from "../helpers";

/**
 * GET /admin/deliveries?status=&company_id=&courier_id=&q=&offset=&limit=
 * `q` : numéro de commande, nom de la cliente ou téléphone.
 */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { status, company_id, courier_id, order_id, q } = req.query as Record<string, string | undefined>;
  const limit = Math.min(Number(req.query.limit ?? 50) || 50, 200);
  const offset = Math.max(Number(req.query.offset ?? 0) || 0, 0);

  const filters: Record<string, unknown> = {};
  if (status && DELIVERY_STATUSES.includes(status as DeliveryStatus)) filters.status = status;
  if (order_id) filters.order_id = order_id
  if (company_id) filters.company_id = company_id === "none" ? null : company_id;
  if (courier_id) filters.courier_id = courier_id === "none" ? null : courier_id;
  const search = q?.trim().replace(/^n°\s*/i, "");
  if (search) {
    filters.$or = /^\d+$/.test(search)
      ? [{ order_display_id: Number(search) }, { phone: { $ilike: `%${search}%` } }]
      : [{ customer_name: { $ilike: `%${search}%` } }, { phone: { $ilike: `%${search}%` } }];
  }

  const [deliveries, count] = await deliveryService(req).listAndCountDeliveries(filters, {
    relations: ["company", "courier"],
    order: { created_at: "DESC" },
    skip: offset,
    take: limit,
  });
  res.json({ deliveries, count, offset, limit });
}
