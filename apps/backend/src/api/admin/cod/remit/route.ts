import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

import type { RemitBody } from "../../../validators";
import { actorOf, deliveryService } from "../../helpers";

/** POST /admin/cod/remit — { ids, reference? } : argent reçu du livreur / de la société. */
export async function POST(req: AuthenticatedMedusaRequest<RemitBody>, res: MedusaResponse) {
  const { ids, reference } = req.validatedBody;
  const updated = await deliveryService(req).markCodRemitted(ids, reference);
  req.scope
    .resolve(ContainerRegistrationKeys.LOGGER)
    .info(`[encaissements] ${updated.length} livraison(s) reversée(s) (réf. ${reference ?? "—"}) par ${actorOf(req)}`);
  res.json({ count: updated.length });
}
