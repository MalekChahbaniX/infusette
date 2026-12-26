import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";

import { GOUVERNORAT_NAMES } from "../lib/gouvernorats";
import { FEATURE_TOGGLE_MODULE } from "../modules/feature-toggle";
import type FeatureToggleModuleService from "../modules/feature-toggle/service";

const formatTnd = (amount: unknown, lang: "fr" | "ar") =>
  new Intl.NumberFormat(lang === "ar" ? "ar-TN" : "fr-TN", {
    style: "currency",
    currency: "TND",
    minimumFractionDigits: 3,
  }).format(Number(amount ?? 0));

/** Envoie l'email de confirmation (FR/AR) quand une commande est passée. */
export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const notificationService = container.resolve(Modules.NOTIFICATION);
  const features: FeatureToggleModuleService = container.resolve(FEATURE_TOGGLE_MODULE);

  if (!(await features.isEnabled("order_confirmation_email"))) {
    return;
  }

  const {
    data: [order],
  } = await query.graph({
    entity: "order",
    fields: [
      "id",
      "display_id",
      "email",
      "locale",
      "item_subtotal",
      "shipping_total",
      "total",
      "items.product_title",
      "items.variant_title",
      "items.quantity",
      "items.total",
      "shipping_methods.name",
      "shipping_address.*",
    ],
    filters: { id: data.id },
  });

  if (!order?.email) {
    logger.warn(`[email] Commande ${data.id} sans email : confirmation non envoyée.`);
    return;
  }

  const lang = order.locale?.toLowerCase().startsWith("ar") ? "ar" : "fr";
  const address = order.shipping_address;
  const province = address?.province ?? "";
  const gouvernorat = GOUVERNORAT_NAMES[province]?.[lang] ?? province;

  try {
    await notificationService.createNotifications({
      to: order.email,
      channel: "email",
      template: "order-placed",
      data: {
        lang,
        display_id: order.display_id,
        customer_name: [address?.first_name, address?.last_name].filter(Boolean).join(" "),
        items: (order.items ?? []).map((item) => ({
          title: [item?.product_title, item?.variant_title].filter(Boolean).join(" — "),
          quantity: item?.quantity,
          total: formatTnd(item?.total, lang),
        })),
        subtotal: formatTnd(order.item_subtotal, lang),
        shipping: formatTnd(order.shipping_total, lang),
        total: formatTnd(order.total, lang),
        shipping_method: order.shipping_methods?.[0]?.name ?? "",
        address: [
          address?.address_1,
          address?.address_2,
          [address?.city, gouvernorat].filter(Boolean).join(", "),
          address?.postal_code,
        ].filter(Boolean),
        phone: address?.phone ?? "",
      },
    });
  } catch (error) {
    // Un email en échec ne doit jamais bloquer la commande.
    logger.error(`[email] Confirmation de la commande ${order.id} non envoyée : ${error}`);
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
};
