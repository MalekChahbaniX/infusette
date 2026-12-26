import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { MedusaError } from "@medusajs/framework/utils";

import type { UpdateCompanyBody } from "../../../validators";
import { deliveryService } from "../../helpers";

/** POST /admin/delivery-companies/:id */
export async function POST(req: AuthenticatedMedusaRequest<UpdateCompanyBody>, res: MedusaResponse) {
  const service = deliveryService(req);
  await service.retrieveDeliveryCompany(req.params.id);
  const company = await service.updateDeliveryCompanies({ id: req.params.id, ...req.validatedBody });
  res.json({ company });
}

/** DELETE /admin/delivery-companies/:id — seulement sans livraisons ni livreurs (sinon : désactiver). */
export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service = deliveryService(req);
  const [deliveries, couriers] = await Promise.all([
    service.listDeliveries({ company_id: req.params.id }, { take: 1 }),
    service.listCouriers({ company_id: req.params.id }, { take: 1 }),
  ]);
  if (deliveries.length || couriers.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Cette société a des livreurs ou des livraisons : désactivez-la plutôt que de la supprimer."
    );
  }
  await service.deleteDeliveryCompanies(req.params.id);
  res.json({ id: req.params.id, deleted: true });
}
