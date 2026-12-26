import type { MedusaContainer } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
  capturePaymentWorkflow,
  createOrderFulfillmentWorkflow,
  createOrderShipmentWorkflow,
  markOrderFulfillmentAsDeliveredWorkflow,
} from "@medusajs/medusa/core-flows";

import { DELIVERY_MODULE } from "../modules/delivery";
import type { DeliveryStatus } from "../modules/delivery/constants";
import type DeliveryModuleService from "../modules/delivery/service";
import { GOUVERNORAT_NAMES } from "./gouvernorats";

const COD_PROVIDER = "pp_cod_cod";

const ORDER_FIELDS = [
  "id",
  "display_id",
  "total",
  "currency_code",
  "metadata",
  "items.id",
  "items.quantity",
  "items.product_title",
  "items.variant_title",
  "shipping_methods.name",
  "shipping_address.*",
  "payment_collections.payments.id",
  "payment_collections.payments.provider_id",
  "payment_collections.payments.captured_at",
];

const normalize = (value?: string | null) =>
  (value ?? "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

async function retrieveOrder(container: MedusaContainer, orderId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const {
    data: [order],
  } = await query.graph({ entity: "order", fields: ORDER_FIELDS, filters: { id: orderId } });
  return order;
}

const codPayments = (order: Awaited<ReturnType<typeof retrieveOrder>>) =>
  (order?.payment_collections ?? [])
    .flatMap((pc) => pc?.payments ?? [])
    .filter((p): p is NonNullable<typeof p> => !!p && p.provider_id === COD_PROVIDER);

/**
 * Crée la livraison d'une commande (appelé à chaque nouvelle commande).
 * La société est retrouvée d'après le mode de livraison choisi par la cliente.
 */
export async function createDeliveryForOrder(container: MedusaContainer, orderId: string) {
  const service: DeliveryModuleService = container.resolve(DELIVERY_MODULE);
  const [existing] = await service.listDeliveries({ order_id: orderId });
  if (existing) {
    return existing;
  }

  const order = await retrieveOrder(container, orderId);
  if (!order) {
    throw new Error(`Commande ${orderId} introuvable`);
  }

  const address = order.shipping_address;
  const shippingMethod = order.shipping_methods?.[0]?.name ?? null;
  const companies = await service.listDeliveryCompanies({ is_active: true });
  const method = normalize(shippingMethod);
  const company = companies.find(
    (c) => method.includes(normalize(c.code)) || method.includes(normalize(c.name))
  );
  const isCod = codPayments(order).length > 0;
  const note = (order.metadata as Record<string, unknown> | null)?.delivery_note;

  return service.createDeliveries({
    order_id: order.id,
    order_display_id: Number(order.display_id ?? 0),
    customer_name: [address?.first_name, address?.last_name].filter(Boolean).join(" ") || "—",
    phone: address?.phone ?? null,
    gouvernorat: GOUVERNORAT_NAMES[address?.province ?? ""]?.fr ?? address?.province ?? null,
    city: address?.city ?? null,
    address: [address?.address_1, address?.address_2].filter(Boolean).join(", ") || null,
    postal_code: address?.postal_code ?? null,
    delivery_note: typeof note === "string" && note ? note : null,
    shipping_method: shippingMethod,
    items_summary: (order.items ?? [])
      .map((i) => `${i?.quantity} × ${i?.product_title}${i?.variant_title ? ` (${i.variant_title})` : ""}`)
      .join("\n"),
    cod_amount: isCod ? Number(order.total ?? 0) : 0,
    currency_code: order.currency_code ?? "tnd",
    company_id: company?.id ?? null,
    history: { entries: [{ status: "pending", at: new Date().toISOString(), note: "Commande reçue", by: null }] },
  });
}

/**
 * Change le statut d'une livraison et met la commande Medusa à jour :
 * - « En cours de livraison » : expédition créée (commande « Expédiée ») ;
 * - « Livrée » : commande « Livrée » et paiement à la livraison encaissé.
 * Les mises à jour de la commande ne bloquent jamais le changement de statut :
 * en cas d'erreur, elles sont notées dans l'historique.
 */
export async function applyDeliveryStatus(
  container: MedusaContainer,
  deliveryId: string,
  status: DeliveryStatus,
  options: { note?: string | null; by?: string | null } = {}
) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const service: DeliveryModuleService = container.resolve(DELIVERY_MODULE);

  let delivery = await service.changeDeliveryStatus(deliveryId, status, options);
  const warn = async (message: string, error: unknown) => {
    logger.warn(`[livraison] ${message} (commande ${delivery.order_display_id}) : ${String(error)}`);
    delivery = await service.addDeliveryNote(delivery.id, `⚠ ${message}`, "système");
  };

  if (status === "shipped" && !delivery.fulfillment_id) {
    try {
      const order = await retrieveOrder(container, delivery.order_id);
      const items = (order?.items ?? [])
        .filter((i): i is NonNullable<typeof i> => !!i)
        .map((i) => ({ id: i.id, quantity: i.quantity }));
      const { result: fulfillment } = await createOrderFulfillmentWorkflow(container).run({
        input: { order_id: delivery.order_id, items, created_by: options.by ?? undefined, no_notification: true },
      });
      await createOrderShipmentWorkflow(container).run({
        input: {
          order_id: delivery.order_id,
          fulfillment_id: fulfillment.id,
          items,
          created_by: options.by ?? undefined,
          no_notification: true,
          labels: delivery.tracking_number
            ? [{ tracking_number: delivery.tracking_number, tracking_url: "", label_url: "" }]
            : undefined,
        },
      });
      delivery = await service.updateDeliveries({ id: delivery.id, fulfillment_id: fulfillment.id });
    } catch (error) {
      await warn("Expédition non créée dans la commande", error);
    }
  }

  if (status === "delivered") {
    if (delivery.fulfillment_id) {
      try {
        await markOrderFulfillmentAsDeliveredWorkflow(container).run({
          input: { orderId: delivery.order_id, fulfillmentId: delivery.fulfillment_id },
        });
      } catch (error) {
        await warn("Commande non marquée comme livrée", error);
      }
    }
    try {
      const order = await retrieveOrder(container, delivery.order_id);
      for (const payment of codPayments(order).filter((p) => !p.captured_at)) {
        await capturePaymentWorkflow(container).run({
          input: { payment_id: payment.id, captured_by: options.by ?? undefined },
        });
      }
    } catch (error) {
      await warn("Paiement non marqué comme encaissé", error);
    }
  }

  return delivery;
}
