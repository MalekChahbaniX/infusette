import { Module } from "@medusajs/framework/utils";

import FeatureToggleModuleService from "./service";

export const FEATURE_TOGGLE_MODULE = "feature_toggle";

export default Module(FEATURE_TOGGLE_MODULE, {
  service: FeatureToggleModuleService,
});
