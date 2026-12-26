import { HttpTypes } from "@medusajs/types"

import { normalizeText, type Lang } from "."

export type Ingredient = { name: string; benefit?: string }

type ContentMeta = {
  ingredients?: Ingredient[]
  highlights?: string[]
  symptoms?: string[]
}

/**
 * Contenu enrichi d'un produit (métadonnées Medusa) : ingrédients, points forts
 * et symptômes. Le français est à la racine de `metadata`, l'arabe sous
 * `metadata.ar` ; on retombe sur le français si la traduction manque.
 */
export function getProductContent(product: HttpTypes.StoreProduct, lang: Lang) {
  const meta = (product.metadata ?? {}) as ContentMeta & {
    ar?: ContentMeta
    sachets?: number
    weight_grams?: number
  }
  const local: ContentMeta = lang === "ar" ? meta.ar ?? {} : meta

  return {
    ingredients: local.ingredients?.length ? local.ingredients : meta.ingredients ?? [],
    highlights: local.highlights?.length ? local.highlights : meta.highlights ?? [],
    symptoms: local.symptoms?.length ? local.symptoms : meta.symptoms ?? [],
    sachets: typeof meta.sachets === "number" ? meta.sachets : undefined,
    weightGrams: typeof meta.weight_grams === "number" ? meta.weight_grams : undefined,
  }
}

/** Tout le texte cherchable d'un produit, dans les deux langues. */
function searchableText(product: HttpTypes.StoreProduct): string {
  const meta = (product.metadata ?? {}) as ContentMeta & { ar?: ContentMeta }
  const parts: (string | null | undefined)[] = [
    product.title,
    product.subtitle,
    product.description,
    product.handle,
  ]
  for (const content of [meta, meta.ar ?? {}]) {
    parts.push(...(content.symptoms ?? []), ...(content.highlights ?? []))
    for (const ingredient of content.ingredients ?? []) {
      parts.push(ingredient.name, ingredient.benefit)
    }
  }
  return normalizeText(parts.filter(Boolean).join(" "))
}

const STOP_WORDS = new Set([
  "de", "la", "le", "les", "des", "du", "pour", "et", "un", "une", "mon", "ma",
  "mes", "en", "au", "aux", "a", "j", "ai", "je", "contre", "avec", "infusion",
  "tisane", "من", "في", "على", "مع", "ضد",
])

/** Retire l'article arabe « ال » pour que « دورة » trouve « الدورة ». */
const stripArticle = (word: string) =>
  word.length > 3 && word.startsWith("ال") ? word.slice(2) : word

/**
 * Recherche par symptôme / plante / besoin, en français et en arabe.
 * Les produits qui contiennent le plus de mots de la requête sont renvoyés
 * (les mots vides comme « pour », « de » sont ignorés).
 */
export function searchProducts(
  products: HttpTypes.StoreProduct[],
  query: string
): HttpTypes.StoreProduct[] {
  const terms = normalizeText(query)
    .split(" ")
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
    .map(stripArticle)
  if (!terms.length) {
    return []
  }

  const scored = products.map((product) => {
    const words = searchableText(product).split(" ").map(stripArticle)
    const matches = terms.filter((term) => words.some((word) => word.startsWith(term))).length
    return { product, matches }
  })
  const best = Math.max(0, ...scored.map(({ matches }) => matches))
  if (!best) {
    return []
  }
  return scored.filter(({ matches }) => matches === best).map(({ product }) => product)
}
