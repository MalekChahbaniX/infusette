import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

import { FEATURE_TOGGLE_MODULE } from "../../../../modules/feature-toggle";
import type FeatureToggleModuleService from "../../../../modules/feature-toggle/service";
import type { UpdateFeatureBody } from "../../../validators";

/** POST /admin/features/:key — active ou désactive une fonctionnalité. */
export async function POST(
  req: AuthenticatedMedusaRequest<UpdateFeatureBody>,
  res: MedusaResponse
) {
  const service: FeatureToggleModuleService = req.scope.resolve(FEATURE_TOGGLE_MODULE);
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER);
  const { key } = req.params;
  const { enabled } = req.validatedBody;

  await service.setFlag(key, enabled);
  logger.info(
    `[features] ${key} ${enabled ? "activée" : "désactivée"} par ${req.auth_context?.actor_id ?? "?"}`
  );
  res.json({ features: await service.listStates() });
}
