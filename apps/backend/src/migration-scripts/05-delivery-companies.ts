import type { MedusaContainer } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

import { createDeliveryForOrder } from "../lib/delivery";
import { DELIVERY_MODULE } from "../modules/delivery";
import type DeliveryModuleService from "../modules/delivery/service";

/**
 * Sociétés de livraison de test (Aramex, First Delivery), un livreur de test,
 * et une livraison pour chaque commande existante.
 * Coordonnées à compléter dans le dashboard : Livraisons → Partenaires.
 */
export default async function delivery_companies({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const service: DeliveryModuleService = container.resolve(DELIVERY_MODULE);

  const existing = await service.listDeliveryCompanies({});
  if (!existing.length) {
    const [, firstDelivery] = await service.createDeliveryCompanies([
      { name: "Aramex", code: "aramex", tracking_url: "https://www.aramex.com/track/results?ShipmentNumber={tracking}" },
      { name: "First Delivery", code: "first-delivery" },
    ]);
    await service.createCouriers({
      name: "Livreur test",
      phone: "+216 20 000 000",
      company_id: firstDelivery.id,
      notes: "Livreur de démonstration : à modifier ou supprimer.",
    });
  }

  const { data: orders } = await query.graph({ entity: "order", fields: ["id"] });
  for (const order of orders) {
    await createDeliveryForOrder(container, order.id);
  }

  logger.info(`Livraisons : sociétés de test prêtes, ${orders.length} commande(s) rattachée(s).`);
}
