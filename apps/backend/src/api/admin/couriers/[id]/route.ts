import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { MedusaError } from "@medusajs/framework/utils";

import type { UpdateCourierBody } from "../../../validators";
import { deliveryService } from "../../helpers";

/** POST /admin/couriers/:id */
export async function POST(req: AuthenticatedMedusaRequest<UpdateCourierBody>, res: MedusaResponse) {
  const service = deliveryService(req);
  await service.retrieveCourier(req.params.id);
  const courier = await service.updateCouriers({ id: req.params.id, ...req.validatedBody });
  res.json({ courier });
}

/** DELETE /admin/couriers/:id — seulement sans livraisons (sinon : désactiver). */
export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service = deliveryService(req);
  const deliveries = await service.listDeliveries({ courier_id: req.params.id }, { take: 1 });
  if (deliveries.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Ce livreur a des livraisons : désactivez-le plutôt que de le supprimer."
    );
  }
  await service.deleteCouriers(req.params.id);
  res.json({ id: req.params.id, deleted: true });
}
