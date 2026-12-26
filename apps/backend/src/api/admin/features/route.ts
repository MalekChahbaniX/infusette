import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";

import { FEATURE_TOGGLE_MODULE } from "../../../modules/feature-toggle";
import type FeatureToggleModuleService from "../../../modules/feature-toggle/service";

/** GET /admin/features — liste des fonctionnalités avec libellés et état. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: FeatureToggleModuleService = req.scope.resolve(FEATURE_TOGGLE_MODULE);
  res.json({ features: await service.listStates() });
}
