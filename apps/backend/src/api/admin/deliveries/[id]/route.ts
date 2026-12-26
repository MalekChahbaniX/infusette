import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { MedusaError } from "@medusajs/framework/utils";

import type { UpdateDeliveryBody } from "../../../validators";
import { deliveryService } from "../../helpers";

/** GET /admin/deliveries/:id */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const delivery = await deliveryService(req).retrieveDelivery(req.params.id, {
    relations: ["company", "courier"],
  });
  res.json({ delivery });
}

/** POST /admin/deliveries/:id — assigner société / livreur, n° de suivi, notes. */
export async function POST(req: AuthenticatedMedusaRequest<UpdateDeliveryBody>, res: MedusaResponse) {
  const service = deliveryService(req);
  const body = req.validatedBody;
  const delivery = await service.retrieveDelivery(req.params.id);

  if (["delivered", "returned", "cancelled"].includes(delivery.status) &&
      (body.company_id !== undefined || body.courier_id !== undefined)) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Livraison terminée : réassignation impossible.");
  }

  const update: Record<string, unknown> = { id: delivery.id };
  if (body.courier_id !== undefined) {
    update.courier_id = body.courier_id || null;
    if (body.courier_id && body.company_id === undefined) {
      // Un livreur rattaché à une société entraîne cette société.
      const courier = await service.retrieveCourier(body.courier_id);
      if (courier.company_id) update.company_id = courier.company_id;
    }
  }
  if (body.company_id !== undefined) update.company_id = body.company_id || null;
  if (body.tracking_number !== undefined) update.tracking_number = body.tracking_number;
  if (body.notes !== undefined) update.notes = body.notes;

  await service.updateDeliveries(update);
  res.json({
    delivery: await service.retrieveDelivery(delivery.id, { relations: ["company", "courier"] }),
  });
}
