import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";

import { FEATURE_TOGGLE_MODULE } from "../../../modules/feature-toggle";
import type FeatureToggleModuleService from "../../../modules/feature-toggle/service";

/** GET /store/features — état des interrupteurs, lu par le storefront. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service: FeatureToggleModuleService = req.scope.resolve(FEATURE_TOGGLE_MODULE);
  res.json({ features: await service.getFlags() });
}
