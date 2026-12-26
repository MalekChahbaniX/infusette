import type { Dictionary, Lang } from "@lib/i18n"

/**
 * Traduit une erreur renvoyée par les actions du compte (codes maison ou
 * messages anglais de Medusa) en message lisible pour la cliente.
 */
export function accountErrorMessage(raw: string | null | undefined, t: Dictionary): string | null {
  if (!raw) return null
  const e = t.account.errors
  const text = raw.toLowerCase()
  if (raw === "phone") return e.phone
  if (raw === "password") return e.password
  if (text.includes("invalid email or password") || text.includes("unauthorized")) {
    return e.invalidCredentials
  }
  if (text.includes("already exists")) return e.emailExists
  if (text.includes("trop de tentatives") || text.includes("too many")) return e.tooMany
  return e.generic
}

export const formatDate = (value: string | Date | null | undefined, lang: Lang) =>
  value
    ? new Date(value).toLocaleDateString(lang === "ar" ? "ar-TN" : "fr-TN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : ""
