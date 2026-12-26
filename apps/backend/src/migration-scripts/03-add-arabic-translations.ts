import { MedusaContainer } from "@medusajs/framework";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
  createTranslationsWorkflow,
  updateProductsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

/**
 * Infusette: French (base content) + Arabic (ar-TN translations).
 *
 * - Product title/subtitle/description in Arabic live in the Translation
 *   module (editable from the dashboard, served with `x-medusa-locale`).
 * - Ingredients, highlights and symptom keywords live in product metadata;
 *   their Arabic version is stored under `metadata.ar`.
 *
 * Runs once, on `medusa db:migrate`. TEST CONTENT: review the wording.
 */

export const LOCALE_FR = "fr-FR";
export const LOCALE_AR = "ar-TN";

type ArPack = {
  title: string;
  subtitle: string;
  description: string;
  ingredients: { name: string; benefit?: string }[];
  highlights: string[];
  symptoms: string[];
};

const AR: Record<string, ArPack> = {
  "self-care-rituals": {
    title: "باقة طقوس العناية الذاتية",
    subtitle: "طقس طبيعي لكل يوم من أيام الدورة",
    description:
      "علبة صُمّمت بعناية لمرافقة المرأة طوال دورتها الشهرية. كل منقوع مُركّب لتلبية الاحتياجات الخاصة بكل مرحلة: الحيض، المرحلة الجُريبية، الإباضة والمرحلة الأصفرية.",
    ingredients: [
      { name: "البابونج الألماني", benefit: "يساعد على النوم" },
      { name: "النعناع الفلفلي", benefit: "يمنح إحساسًا بالانتعاش" },
      { name: "اللويزة", benefit: "مُرخٍ طبيعي" },
      { name: "البردقوش", benefit: "يساعد على تنظيم الهرمونات الأنثوية" },
      { name: "الزعتر", benefit: "مضاد للالتهابات" },
      { name: "إكليل الجبل", benefit: "منشّط لطيف" },
      { name: "الخزامى", benefit: "خصائص مضادة للتشنّج" },
      { name: "زهر البرتقال", benefit: "يحسّن المزاج" },
      { name: "الكركديه", benefit: "يدعم التوازن الهرموني" },
      { name: "البسباس", benefit: "يقلّل الانتفاخ" },
    ],
    highlights: [
      "خالٍ من الكافيين",
      "مزيج عطري رقيق",
      "توازن هرموني وراحة نفسية",
    ],
    symptoms: [
      "آلام الدورة الشهرية",
      "الدورة",
      "دورة مؤلمة",
      "تقلصات البطن",
      "التوازن الهرموني",
      "دورة غير منتظمة",
      "راحة المرأة",
    ],
  },
  digestion: {
    title: "باقة الهضم",
    subtitle: "راحة الهضم بعد الوجبات",
    description:
      "منقوع منعش ولطيف، مثالي بعد الوجبات لدعم الهضم والتخفيف من اضطرابات الجهاز الهضمي.",
    ingredients: [
      { name: "النعناع الفلفلي" },
      { name: "البسباس" },
      { name: "الورد الدمشقي" },
    ],
    highlights: ["طعم منعش", "يساعد على هضم خفيف وطبيعي"],
    symptoms: [
      "آلام البطن",
      "الانتفاخ",
      "عسر الهضم",
      "تقلصات هضمية",
      "راحة بعد الأكل",
    ],
  },
  relaxation: {
    title: "باقة الاسترخاء",
    subtitle: "منقوعات مهدّئة",
    description:
      "مزيج زهري مريح يدعو إلى الاسترخاء والتخلّص من التوتر، مثالي في المساء أو في أوقات الضغط.",
    ingredients: [
      { name: "الخزامى" },
      { name: "الزيزفون" },
      { name: "البابونج" },
      { name: "الزعرور" },
    ],
    highlights: ["طعم لطيف وزهري", "يدعم النوم ويخفّف القلق"],
    symptoms: [
      "توتر العضلات",
      "آلام التوتر",
      "صداع",
      "أرق",
      "قلق",
      "توتر",
      "منقوع مهدّئ",
    ],
  },
  concentration: {
    title: "باقة التركيز",
    subtitle: "حيوية ذهنية",
    description:
      "مزيج منشّط يحفّز الانتباه والذاكرة وصفاء الذهن، لبداية يوم جيدة أو لحظات التركيز.",
    ingredients: [
      {
        name: "المورينغا",
        benefit:
          "غنية بالفيتامينات A وC وE والكالسيوم والبوتاسيوم والبروتينات؛ مضادة للأكسدة؛ تقلّل التعب الذهني والجسدي",
      },
      {
        name: "إكليل الجبل",
        benefit: "ينشّط الذاكرة ويساعد على تقليل التعب الذهني",
      },
      {
        name: "الليمون",
        benefit: "يحفّز التركيز واليقظة بفضل رائحته المنعشة",
      },
    ],
    highlights: [
      "خالٍ من الكافيين",
      "طعم منعش ومنشّط",
      "يدعم اليقظة والإنتاجية",
    ],
    symptoms: [
      "صداع خفيف",
      "تعب ذهني",
      "إرهاق ذهني",
      "توتر عصبي",
      "قلة التركيز",
    ],
  },
};

const COLLECTION_AR: Record<string, string> = {
  coffrets: "العلب",
};

export default async function add_arabic_translations({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const translationService = container.resolve(Modules.TRANSLATION);

  // 1. Locale ar-TN (not in Medusa's built-in list).
  const existing = await translationService.listLocales({
    code: [LOCALE_AR],
  });
  if (!existing.length) {
    await translationService.createLocales([
      { code: LOCALE_AR, name: "العربية (تونس)" },
    ]);
  }

  // 2. Store languages: French first (default), then Arabic.
  const {
    data: [store],
  } = await query.graph({ entity: "store", fields: ["id"] });
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        supported_locales: [
          { locale_code: LOCALE_FR },
          { locale_code: LOCALE_AR },
        ],
      },
    },
  });

  // 3. Products: Arabic title/subtitle/description + metadata.ar.
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "metadata"],
    filters: { handle: Object.keys(AR) },
  });

  // Déjà traduits (métadonnées arabes présentes) : ne pas créer de doublons.
  if (products.length && products.every((p) => (p.metadata as Record<string, unknown> | null)?.ar)) {
    logger.info("Arabic translations already present, skipping.");
    return;
  }

  const translations: {
    reference: string;
    reference_id: string;
    locale_code: string;
    translations: Record<string, string>;
  }[] = [];

  for (const product of products) {
    const ar = AR[product.handle];
    translations.push({
      reference: "product",
      reference_id: product.id,
      locale_code: LOCALE_AR,
      translations: {
        title: ar.title,
        subtitle: ar.subtitle,
        description: ar.description,
      },
    });

    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: product.id },
        update: {
          metadata: {
            ...(product.metadata ?? {}),
            ar: {
              ingredients: ar.ingredients,
              highlights: ar.highlights,
              symptoms: ar.symptoms,
            },
          },
        },
      },
    });
  }

  // 4. Collections.
  const { data: collections } = await query.graph({
    entity: "product_collection",
    fields: ["id", "handle"],
    filters: { handle: Object.keys(COLLECTION_AR) },
  });
  for (const collection of collections) {
    translations.push({
      reference: "product_collection",
      reference_id: collection.id,
      locale_code: LOCALE_AR,
      translations: { title: COLLECTION_AR[collection.handle] },
    });
  }

  if (translations.length) {
    await createTranslationsWorkflow(container).run({
      input: { translations },
    });
  }

  logger.info(
    `Arabic translations added for ${products.length} products and ${collections.length} collections.`
  );
}
