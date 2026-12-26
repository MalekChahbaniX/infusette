import { model } from "@medusajs/framework/utils";

/** État d'un interrupteur (seuls ceux modifiés depuis le dashboard sont en base). */
const FeatureToggle = model.define("feature_toggle", {
  id: model.id({ prefix: "ftog" }).primaryKey(),
  key: model.text().unique(),
  enabled: model.boolean(),
});

export default FeatureToggle;
