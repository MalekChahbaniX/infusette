import { MedusaContainer } from "@medusajs/framework";
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies";
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductOptionsWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows";

/**
 * Infusette initial data (runs once, on the first `medusa db:migrate`).
 *
 * TEST DATA: prices, stock and delivery rates are placeholders to be
 * replaced from the dashboard. Amounts are in Tunisian dinars (TND).
 */

const BACKEND_URL = process.env.MEDUSA_BACKEND_URL ?? "http://localhost:9000";
const img = (file: string) => ({ url: `${BACKEND_URL}/static/products/${file}` });

const TEST_STOCK = 100;

type PackSeed = {
  title: string;
  handle: string;
  subtitle: string;
  description: string;
  sachets: number;
  weightGrams: number;
  priceTnd: number;
  sku: string;
  images: { url: string }[];
  ingredients: { name: string; benefit?: string }[];
  highlights: string[];
  symptoms: string[];
};

const PACKS: PackSeed[] = [
  {
    title: "Pack Self Care Rituals",
    handle: "self-care-rituals",
    subtitle: "Un rituel naturel pour chaque jour du cycle",
    description:
      "Un coffret délicatement conçu pour accompagner la femme tout au long de son cycle menstruel. Chaque infusion est formulée pour répondre aux besoins spécifiques de chaque phase : règles, phase folliculaire, ovulation et phase lutéale.",
    sachets: 28,
    weightGrams: 84,
    priceTnd: 89,
    sku: "INF-SCR-28",
    images: [
      img("self-care-rituals-coffret.jpg"),
      img("self-care-rituals-sachet-01.jpg"),
      img("self-care-rituals-sachet-11.jpg"),
      img("self-care-rituals-sachet-12.jpg"),
      img("self-care-rituals-sachet-28.jpg"),
    ],
    ingredients: [
      { name: "Camomille allemande", benefit: "Facilite l'endormissement" },
      { name: "Menthe poivrée", benefit: "Apporte une sensation de fraîcheur" },
      { name: "Lippia citriodora", benefit: "Relaxante naturelle" },
      { name: "Origanum majorana", benefit: "Régule les hormones féminines" },
      { name: "Thymus vulgaris", benefit: "Anti-inflammatoire" },
      { name: "Rosmarinus officinalis", benefit: "Stimulant doux" },
      { name: "Lavandula angustifolia", benefit: "Propriétés antispasmodiques" },
      { name: "Fleur d'oranger", benefit: "Réconforte l'humeur" },
      { name: "Hibiscus sabdariffa", benefit: "Favorise un bon équilibre hormonal" },
      { name: "Foeniculum vulgare", benefit: "Réduit les ballonnements" },
    ],
    highlights: [
      "Sans caféine",
      "Délicat mélange aromatique",
      "Équilibre hormonal & bien-être émotionnel",
    ],
    symptoms: [
      "douleurs menstruelles",
      "règles",
      "règles douloureuses",
      "crampes abdominales",
      "équilibre hormonal",
      "soulagement naturel règles",
      "infusion anti-spasmodique",
      "confort féminin",
      "plantes apaisantes",
      "cycle menstruel irrégulier",
    ],
  },
  {
    title: "Pack Digestion",
    handle: "digestion",
    subtitle: "Confort digestif après les repas",
    description:
      "Une infusion fraîche et douce, idéale après les repas pour soutenir la digestion et réduire les inconforts digestifs.",
    sachets: 15,
    weightGrams: 90,
    priceTnd: 45,
    sku: "INF-DIG-15",
    images: [img("digestion-coffret.jpg"), img("digestion-sachet.jpg")],
    ingredients: [
      { name: "Menthe poivrée" },
      { name: "Fenouil (Foeniculum vulgare)" },
      { name: "Rose (Rosa damascena)" },
    ],
    highlights: [
      "Goût rafraîchissant",
      "Favorise une digestion légère et naturelle",
    ],
    symptoms: [
      "douleurs abdominales",
      "ballonnements douloureux",
      "digestion difficile",
      "crampes digestives",
      "soulagement ventre",
      "confort après-repas",
    ],
  },
  {
    title: "Pack Relaxation",
    handle: "relaxation",
    subtitle: "Infusions apaisantes",
    description:
      "Un mélange floral et réconfortant qui invite à la détente et au lâcher-prise, parfait pour le soir ou les moments de stress.",
    sachets: 15,
    weightGrams: 90,
    priceTnd: 45,
    sku: "INF-REL-15",
    images: [img("relaxation-coffret.jpg"), img("relaxation-sachet.jpg")],
    ingredients: [
      { name: "Lavande (Lavandula angustifolia)" },
      { name: "Tilleul (Tilia cordata)" },
      { name: "Camomille (Matricaria chamomilla)" },
      { name: "Aubépine (Crataegus monogyna)" },
    ],
    highlights: ["Goût doux et floral", "Soutient le sommeil et réduit l'anxiété"],
    symptoms: [
      "tensions musculaires",
      "douleurs liées au stress",
      "maux de tête",
      "insomnie",
      "stress",
      "nervosité douloureuse",
      "tisane relaxante anti-douleur",
      "infusion calmante",
    ],
  },
  {
    title: "Pack Concentration",
    handle: "concentration",
    subtitle: "Vitalité mentale",
    description:
      "Un mélange vivifiant qui stimule l'attention, la mémoire et la clarté mentale pour bien démarrer la journée ou se concentrer.",
    sachets: 15,
    weightGrams: 90,
    priceTnd: 45,
    sku: "INF-CON-15",
    images: [img("concentration-coffret.jpg"), img("concentration-sachet.jpg")],
    ingredients: [
      {
        name: "Moringa (Moringa oleifera)",
        benefit:
          "Riche en vitamines A, C, E, calcium, potassium et protéines ; antioxydant ; réduit la fatigue mentale et physique",
      },
      {
        name: "Romarin (Rosmarinus officinalis)",
        benefit: "Stimule la mémoire, aide à réduire la fatigue mentale",
      },
      {
        name: "Citron (Citrus limon)",
        benefit: "Stimule la concentration et la vigilance grâce à son parfum tonique",
      },
    ],
    highlights: [
      "Sans caféine",
      "Goût tonique et énergisant",
      "Soutient la vigilance et la productivité",
    ],
    symptoms: [
      "maux de tête légers",
      "fatigue mentale",
      "surcharge mentale douloureuse",
      "tensions nerveuses",
      "infusion pour cerveau fatigué",
    ],
  },
];

export default async function initial_data_seed({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  );

  // Déjà initialisée (région TND présente) : ne rien recréer.
  const { data: existingRegions } = await query.graph({
    entity: "region",
    fields: ["id"],
    filters: { currency_code: "tnd" },
  });
  if (existingRegions.length) {
    logger.info("[Infusette] Store already seeded, skipping.");
    return;
  }

  logger.info("[Infusette] Seeding store...");
  const {
    result: [salesChannel],
  } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [
        { name: "Boutique en ligne", description: "Site infusette.tn" },
      ],
    },
  });

  const {
    result: [publishableApiKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        { title: "Storefront Infusette", type: "publishable", created_by: "" },
      ],
    },
  });

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableApiKey.id, add: [salesChannel.id] },
  });

  await createStoresWorkflow(container).run({
    input: {
      stores: [
        {
          name: "Infusette",
          supported_currencies: [{ currency_code: "tnd", is_default: true }],
          default_sales_channel_id: salesChannel.id,
        },
      ],
    },
  });

  logger.info("[Infusette] Seeding Tunisia region (TND)...");
  const {
    result: [region],
  } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Tunisie",
          currency_code: "tnd",
          countries: ["tn"],
          // pp_system_default = manual payment, used as cash on delivery for now.
          // Konnect / Flouci providers will be added in phase 5.
          payment_providers: ["pp_system_default"],
          metadata: DEFAULT_REGION_STORE_POLICIES,
        },
      ],
    },
  });

  // Prices are entered tax-inclusive; tax rates are configured later.
  await createTaxRegionsWorkflow(container).run({
    input: [{ country_code: "tn", provider_id: "tp_system" }],
  });

  logger.info("[Infusette] Seeding stock location & delivery...");
  const {
    result: [stockLocation],
  } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        {
          name: "Entrepôt Infusette",
          address: { city: "Tunis", country_code: "TN", address_1: "" },
        },
      ],
    },
  });

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  });

  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });
  const shippingProfile = shippingProfiles[0];

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Livraison Tunisie",
    type: "shipping",
    service_zones: [
      {
        name: "Tunisie",
        geo_zones: [{ country_code: "tn", type: "country" }],
      },
    ],
  });

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  });

  // TEST carriers and rates. Their real APIs will be plugged in phase 4.
  const carriers = [
    {
      name: "Aramex",
      code: "aramex",
      description: "Livraison en 48 à 72 h partout en Tunisie.",
      price: 8,
    },
    {
      name: "First Delivery",
      code: "first-delivery",
      description: "Livraison en 24 à 48 h partout en Tunisie.",
      price: 7,
    },
  ];

  await createShippingOptionsWorkflow(container).run({
    input: carriers.map((c) => ({
      name: c.name,
      price_type: "flat" as const,
      provider_id: "manual_manual",
      service_zone_id: fulfillmentSet.service_zones[0].id,
      shipping_profile_id: shippingProfile.id,
      type: { label: c.name, description: c.description, code: c.code },
      prices: [
        { currency_code: "tnd", amount: c.price },
        { region_id: region.id, amount: c.price },
      ],
      rules: [
        { attribute: "enabled_in_store", value: "true", operator: "eq" },
        { attribute: "is_return", value: "false", operator: "eq" },
      ],
    })),
  });

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: stockLocation.id, add: [salesChannel.id] },
  });

  logger.info("[Infusette] Seeding products...");
  const {
    result: [collection],
  } = await createCollectionsWorkflow(container).run({
    input: { collections: [{ title: "Coffrets", handle: "coffrets" }] },
  });

  const {
    result: [formatOption],
  } = await createProductOptionsWorkflow(container).run({
    input: { product_options: [{ title: "Format", values: ["Coffret"] }] },
  });

  await createProductsWorkflow(container).run({
    input: {
      products: PACKS.map((p) => ({
        title: p.title,
        subtitle: p.subtitle,
        handle: p.handle,
        description: p.description,
        collection_id: collection.id,
        weight: p.weightGrams,
        status: ProductStatus.PUBLISHED,
        shipping_profile_id: shippingProfile.id,
        thumbnail: p.images[0].url,
        images: p.images,
        options: [{ id: formatOption.id }],
        metadata: {
          sachets: p.sachets,
          weight_grams: p.weightGrams,
          ingredients: p.ingredients,
          highlights: p.highlights,
          symptoms: p.symptoms,
        },
        variants: [
          {
            title: `Coffret de ${p.sachets} sachets – ${p.weightGrams} g`,
            sku: p.sku,
            options: { Format: "Coffret" },
            manage_inventory: true,
            prices: [{ amount: p.priceTnd, currency_code: "tnd" }],
          },
        ],
        sales_channels: [{ id: salesChannel.id }],
      })),
    },
  });

  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id"],
  });

  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: inventoryItems.map((item) => ({
        location_id: stockLocation.id,
        stocked_quantity: TEST_STOCK,
        inventory_item_id: item.id,
      })),
    },
  });

  logger.info("[Infusette] Initial data seeded.");
}
