import { MedusaError, MedusaService } from "@medusajs/framework/utils";

import { FEATURE_DEFINITIONS, type FeatureKey } from "./definitions";
import FeatureToggle from "./models/feature-toggle";

export type FeatureState = {
  key: FeatureKey;
  group: string;
  label: string;
  description: string;
  enabled: boolean;
  default: boolean;
};

const CACHE_MS = 5_000;

class FeatureToggleModuleService extends MedusaService({ FeatureToggle }) {
  private cache_: { at: number; flags: Record<string, boolean> } | null = null;

  /** Tous les interrupteurs : valeur en base, sinon valeur par défaut. */
  async getFlags(): Promise<Record<FeatureKey, boolean>> {
    if (this.cache_ && Date.now() - this.cache_.at < CACHE_MS) {
      return this.cache_.flags as Record<FeatureKey, boolean>;
    }
    const rows = await this.listFeatureToggles({}, { take: null });
    const stored = new Map(rows.map((row) => [row.key, row.enabled]));
    const flags = Object.fromEntries(
      FEATURE_DEFINITIONS.map((def) => [def.key, stored.get(def.key) ?? def.default])
    ) as Record<FeatureKey, boolean>;
    this.cache_ = { at: Date.now(), flags };
    return flags;
  }

  async isEnabled(key: FeatureKey): Promise<boolean> {
    return (await this.getFlags())[key];
  }

  async listStates(): Promise<FeatureState[]> {
    const flags = await this.getFlags();
    return FEATURE_DEFINITIONS.map((def) => ({
      key: def.key,
      group: def.group,
      label: def.label,
      description: def.description,
      default: def.default,
      enabled: flags[def.key],
    }));
  }

  async setFlag(key: string, enabled: boolean): Promise<void> {
    if (!FEATURE_DEFINITIONS.some((def) => def.key === key)) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Fonctionnalité inconnue : ${key}`);
    }
    const [existing] = await this.listFeatureToggles({ key });
    if (existing) {
      await this.updateFeatureToggles({ id: existing.id, enabled });
    } else {
      await this.createFeatureToggles({ key, enabled });
    }
    this.cache_ = null;
  }
}

export default FeatureToggleModuleService;
