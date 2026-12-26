/**
 * Les 24 gouvernorats de Tunisie. `code` = valeur envoyée dans
 * `shipping_address.province` ; elle détermine les tarifs de livraison
 * (zones configurées côté backend). Copie de
 * `apps/backend/src/lib/gouvernorats.ts` (sans les zones) : garder synchronisé.
 */
export const GOUVERNORATS: { code: string; fr: string; ar: string }[] = [
  { code: "tn-12", fr: "Ariana", ar: "أريانة" },
  { code: "tn-31", fr: "Béja", ar: "باجة" },
  { code: "tn-13", fr: "Ben Arous", ar: "بن عروس" },
  { code: "tn-23", fr: "Bizerte", ar: "بنزرت" },
  { code: "tn-81", fr: "Gabès", ar: "قابس" },
  { code: "tn-71", fr: "Gafsa", ar: "قفصة" },
  { code: "tn-32", fr: "Jendouba", ar: "جندوبة" },
  { code: "tn-41", fr: "Kairouan", ar: "القيروان" },
  { code: "tn-42", fr: "Kasserine", ar: "القصرين" },
  { code: "tn-73", fr: "Kébili", ar: "قبلي" },
  { code: "tn-33", fr: "Le Kef", ar: "الكاف" },
  { code: "tn-14", fr: "La Manouba", ar: "منوبة" },
  { code: "tn-53", fr: "Mahdia", ar: "المهدية" },
  { code: "tn-82", fr: "Médenine", ar: "مدنين" },
  { code: "tn-52", fr: "Monastir", ar: "المنستير" },
  { code: "tn-21", fr: "Nabeul", ar: "نابل" },
  { code: "tn-61", fr: "Sfax", ar: "صفاقس" },
  { code: "tn-43", fr: "Sidi Bouzid", ar: "سيدي بوزيد" },
  { code: "tn-34", fr: "Siliana", ar: "سليانة" },
  { code: "tn-51", fr: "Sousse", ar: "سوسة" },
  { code: "tn-83", fr: "Tataouine", ar: "تطاوين" },
  { code: "tn-72", fr: "Tozeur", ar: "توزر" },
  { code: "tn-11", fr: "Tunis", ar: "تونس" },
  { code: "tn-22", fr: "Zaghouan", ar: "زغوان" },
]

export const gouvernoratName = (code: string | null | undefined, lang: "fr" | "ar") =>
  GOUVERNORATS.find((g) => g.code === code)?.[lang] ?? code ?? ""
