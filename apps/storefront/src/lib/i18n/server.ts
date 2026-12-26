import "server-only"

import { getFeatures } from "@lib/data/features"
import { getLocale } from "@lib/data/locale-actions"
import { dirOf, getDictionary, langFromLocale } from "."

/**
 * Langue courante (cookie `_medusa_locale`) et dictionnaire, côté serveur.
 * Si la version arabe est désactivée dans le dashboard, tout passe en français.
 */
export async function getI18n() {
  const [locale, features] = await Promise.all([getLocale(), getFeatures()])
  const lang = features.arabic_language ? langFromLocale(locale) : "fr"
  return { lang, dir: dirOf(lang), t: getDictionary(lang) }
}
