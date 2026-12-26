/**
 * Numéros tunisiens : 8 chiffres, avec ou sans indicatif (+216, 00216, 216).
 * Retourne le format « +216 22 123 456 », ou null si invalide.
 */
export function normalizeTunisianPhone(raw: string): string | null {
  let digits = raw.replace(/[^\d+]/g, "")
  if (digits.startsWith("+216")) digits = digits.slice(4)
  else if (digits.startsWith("00216")) digits = digits.slice(5)
  else if (digits.startsWith("216") && digits.length === 11) digits = digits.slice(3)

  // Mobiles : 2, 4, 5, 9 ; fixes : 3, 7.
  if (!/^[234579]\d{7}$/.test(digits)) {
    return null
  }
  return `+216 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`
}
