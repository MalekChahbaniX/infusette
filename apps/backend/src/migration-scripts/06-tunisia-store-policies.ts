import { MedusaContainer } from "@medusajs/framework";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows";

import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies";

/**
 * Politiques de la région Tunisie (délai de rétractation légal de 10 jours,
 * délais de livraison locaux), utilisées par les données structurées des
 * produits. Modifiables ensuite dans Réglages > Régions > Métadonnées.
 */
export default async function tunisiaStorePolicies({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "metadata"],
    filters: { currency_code: "tnd" },
  });

  for (const region of regions) {
    await updateRegionsWorkflow(container).run({
      input: {
        selector: { id: region.id },
        update: { metadata: { ...(region.metadata ?? {}), ...DEFAULT_REGION_STORE_POLICIES } },
      },
    });
  }
  logger.info(`[Infusette] Politiques Tunisie appliquées à ${regions.length} région(s).`);
}
