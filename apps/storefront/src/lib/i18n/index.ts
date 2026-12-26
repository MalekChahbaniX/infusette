import ar from "./dictionaries/ar"
import fr, { type Dictionary } from "./dictionaries/fr"

export type { Dictionary }

/** Langues de la vitrine. Le français est la langue par défaut. */
export type Lang = "fr" | "ar"

/** Codes de locale Medusa (module Translation), envoyés dans `x-medusa-locale`. */
export const LOCALE_CODES: Record<Lang, string> = {
  fr: "fr-FR",
  ar: "ar-TN",
}

export const DEFAULT_LANG: Lang = "fr"

const dictionaries: Record<Lang, Dictionary> = { fr, ar }

export const langFromLocale = (locale?: string | null): Lang =>
  locale?.toLowerCase().startsWith("ar") ? "ar" : DEFAULT_LANG

export const getDictionary = (lang: Lang): Dictionary => dictionaries[lang]

export const dirOf = (lang: Lang): "rtl" | "ltr" => (lang === "ar" ? "rtl" : "ltr")

/**
 * Supprime accents, signes diacritiques arabes et casse, pour que la recherche
 * trouve « regles » comme « règles » et « أرق » comme « أَرَق ».
 */
export const normalizeText = (value: string): string =>
  value
    // Lettres arabes avec hamza/madda d'abord (NFD les découperait en deux)
    .replace(/[أإآٱ]/g, "ا")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ً-ٰٕـ]/g, "")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
