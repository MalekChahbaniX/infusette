import { MedusaContainer } from "@medusajs/framework";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
  createServiceZonesWorkflow,
  createShippingOptionsWorkflow,
  deleteServiceZonesWorkflow,
  deleteShippingOptionsWorkflow,
  updateRegionsWorkflow,
} from "@medusajs/medusa/core-flows";

import { DeliveryZone, GOUVERNORATS } from "../lib/gouvernorats";

/**
 * Phase 2 : delivery fees per gouvernorat + cash on delivery.
 *
 * - Replaces the single "Tunisie" service zone with 3 rate zones, each made of
 *   gouvernorats (province geo zones `tn-11`…). The customer only sees the
 *   delivery options of the zone of their gouvernorat.
 * - Each carrier gets one shipping option per zone, with its own price.
 * - The Tunisia region uses the cash-on-delivery provider (`pp_cod_cod`).
 *
 * TEST RATES (TND): editable from the dashboard (Settings > Locations & Shipping).
 * Runs once, on `medusa db:migrate`.
 */

const ZONES: { zone: DeliveryZone; name: string }[] = [
  { zone: "grand-tunis", name: "Grand Tunis" },
  { zone: "nord-sahel", name: "Nord & Sahel" },
  { zone: "centre-sud", name: "Centre & Sud" },
];

const CARRIERS: {
  name: string;
  code: string;
  description: string;
  prices: Record<DeliveryZone, number>;
}[] = [
  {
    name: "Aramex",
    code: "aramex",
    description: "Livraison à domicile en 48 à 72 h.",
    prices: { "grand-tunis": 7, "nord-sahel": 8, "centre-sud": 9 },
  },
  {
    name: "First Delivery",
    code: "first-delivery",
    description: "Livraison à domicile en 24 à 48 h.",
    prices: { "grand-tunis": 6, "nord-sahel": 7, "centre-sud": 8 },
  },
];

export default async function delivery_zones_and_cod({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  const {
    data: [region],
  } = await query.graph({
    entity: "region",
    fields: ["id"],
    filters: { currency_code: "tnd" },
  });

  const {
    data: [fulfillmentSet],
  } = await query.graph({
    entity: "fulfillment_set",
    fields: ["id", "service_zones.id", "service_zones.name", "service_zones.shipping_options.id"],
    filters: { name: "Livraison Tunisie" },
  });

  const { data: profiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });

  // Zones par gouvernorat déjà en place : ne rien refaire.
  if (fulfillmentSet.service_zones.some((zone) => zone?.name === ZONES[0].name)) {
    logger.info("Delivery zones already configured, skipping.");
    return;
  }

  // 1. Remove the country-wide zone and its options (it would match every address).
  const oldOptionIds = fulfillmentSet.service_zones.flatMap((zone) =>
    (zone?.shipping_options ?? []).map((option) => option!.id)
  );
  if (oldOptionIds.length) {
    await deleteShippingOptionsWorkflow(container).run({
      input: { ids: oldOptionIds },
    });
  }
  const oldZoneIds = fulfillmentSet.service_zones.map((zone) => zone!.id);
  if (oldZoneIds.length) {
    await deleteServiceZonesWorkflow(container).run({
      input: { ids: oldZoneIds },
    });
  }

  // 2. One service zone per rate zone, made of gouvernorats.
  const { result: zones } = await createServiceZonesWorkflow(container).run({
    input: {
      data: ZONES.map(({ zone, name }) => ({
        name,
        fulfillment_set_id: fulfillmentSet.id,
        geo_zones: GOUVERNORATS.filter((g) => g.zone === zone).map((g) => ({
          type: "province" as const,
          country_code: "tn",
          province_code: g.code,
        })),
      })),
    },
  });

  // 3. One option per carrier and per zone.
  await createShippingOptionsWorkflow(container).run({
    input: ZONES.flatMap(({ zone, name }) => {
      const serviceZone = zones.find((z) => z.name === name)!;
      return CARRIERS.map((carrier) => ({
        name: carrier.name,
        price_type: "flat" as const,
        provider_id: "manual_manual",
        service_zone_id: serviceZone.id,
        shipping_profile_id: profiles[0].id,
        type: {
          label: carrier.name,
          description: carrier.description,
          code: carrier.code,
        },
        prices: [
          { currency_code: "tnd", amount: carrier.prices[zone] },
          { region_id: region.id, amount: carrier.prices[zone] },
        ],
        rules: [
          { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
          { attribute: "is_return", value: "false", operator: "eq" as const },
        ],
      }));
    }),
  });

  // 4. Cash on delivery for Tunisia.
  await updateRegionsWorkflow(container).run({
    input: {
      selector: { id: region.id },
      update: { payment_providers: ["pp_cod_cod"] },
    },
  });

  logger.info(
    `[Infusette] ${zones.length} delivery zones, ${zones.length * CARRIERS.length} shipping options, cash on delivery enabled.`
  );
}
