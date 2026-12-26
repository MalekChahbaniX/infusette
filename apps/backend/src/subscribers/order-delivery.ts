import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

import { createDeliveryForOrder } from "../lib/delivery";
import { DELIVERY_MODULE } from "../modules/delivery";
import { DELIVERY_TRANSITIONS } from "../modules/delivery/constants";
import type DeliveryModuleService from "../modules/delivery/service";

/**
 * Nouvelle commande → livraison « À préparer ».
 * Commande annulée → livraison annulée (si elle n'est pas déjà partie).
 */
export default async function orderDeliveryHandler({
  event: { name, data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const service: DeliveryModuleService = container.resolve(DELIVERY_MODULE);

  try {
    if (name === "order.placed") {
      await createDeliveryForOrder(container, data.id);
      return;
    }

    const [delivery] = await service.listDeliveries({ order_id: data.id });
    if (delivery && DELIVERY_TRANSITIONS[delivery.status].includes("cancelled")) {
      await service.changeDeliveryStatus(delivery.id, "cancelled", {
        note: "Commande annulée",
        by: "système",
      });
    }
  } catch (error) {
    logger.error(`[livraison] ${name} ${data.id} : ${String(error)}`);
  }
}

export const config: SubscriberConfig = {
  event: ["order.placed", "order.canceled"],
};
