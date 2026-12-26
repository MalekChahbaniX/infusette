import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";

import { applyDeliveryStatus } from "../../../../../lib/delivery";
import type { DeliveryStatusBody } from "../../../../validators";
import { actorOf, deliveryService } from "../../../helpers";

/** POST /admin/deliveries/:id/status — { status, note? } */
export async function POST(req: AuthenticatedMedusaRequest<DeliveryStatusBody>, res: MedusaResponse) {
  const { status, note } = req.validatedBody;
  await applyDeliveryStatus(req.scope, req.params.id, status, { note, by: actorOf(req) });
  res.json({
    delivery: await deliveryService(req).retrieveDelivery(req.params.id, {
      relations: ["company", "courier"],
    }),
  });
}
