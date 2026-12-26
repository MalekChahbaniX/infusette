import type { AuthenticatedMedusaRequest } from "@medusajs/framework/http";

import { DELIVERY_MODULE } from "../../modules/delivery";
import type DeliveryModuleService from "../../modules/delivery/service";

export const deliveryService = (req: AuthenticatedMedusaRequest): DeliveryModuleService =>
  req.scope.resolve(DELIVERY_MODULE);

/** Identifiant de l'admin connecté, pour l'historique. */
export const actorOf = (req: AuthenticatedMedusaRequest) => req.auth_context?.actor_id ?? null;
