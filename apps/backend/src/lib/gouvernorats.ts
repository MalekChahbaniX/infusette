/**
 * Les 24 gouvernorats de Tunisie (codes ISO 3166-2, en minuscules : c'est la
 * valeur stockée dans `address.province` et dans les zones de livraison).
 *
 * `zone` = zone tarifaire de livraison (voir migration delivery-zones).
 * La liste des noms est dupliquée dans le storefront
 * (`apps/storefront/src/lib/gouvernorats.ts`) : garder les deux synchronisées.
 */
export type DeliveryZone = "grand-tunis" | "nord-sahel" | "centre-sud";

export const GOUVERNORATS: {
  code: string;
  fr: string;
  ar: string;
  zone: DeliveryZone;
}[] = [
  { code: "tn-11", fr: "Tunis", ar: "تونس", zone: "grand-tunis" },
  { code: "tn-12", fr: "Ariana", ar: "أريانة", zone: "grand-tunis" },
  { code: "tn-13", fr: "Ben Arous", ar: "بن عروس", zone: "grand-tunis" },
  { code: "tn-14", fr: "La Manouba", ar: "منوبة", zone: "grand-tunis" },
  { code: "tn-21", fr: "Nabeul", ar: "نابل", zone: "nord-sahel" },
  { code: "tn-22", fr: "Zaghouan", ar: "زغوان", zone: "nord-sahel" },
  { code: "tn-23", fr: "Bizerte", ar: "بنزرت", zone: "nord-sahel" },
  { code: "tn-31", fr: "Béja", ar: "باجة", zone: "nord-sahel" },
  { code: "tn-32", fr: "Jendouba", ar: "جندوبة", zone: "nord-sahel" },
  { code: "tn-33", fr: "Le Kef", ar: "الكاف", zone: "nord-sahel" },
  { code: "tn-34", fr: "Siliana", ar: "سليانة", zone: "nord-sahel" },
  { code: "tn-41", fr: "Kairouan", ar: "القيروان", zone: "centre-sud" },
  { code: "tn-42", fr: "Kasserine", ar: "القصرين", zone: "centre-sud" },
  { code: "tn-43", fr: "Sidi Bouzid", ar: "سيدي بوزيد", zone: "centre-sud" },
  { code: "tn-51", fr: "Sousse", ar: "سوسة", zone: "nord-sahel" },
  { code: "tn-52", fr: "Monastir", ar: "المنستير", zone: "nord-sahel" },
  { code: "tn-53", fr: "Mahdia", ar: "المهدية", zone: "nord-sahel" },
  { code: "tn-61", fr: "Sfax", ar: "صفاقس", zone: "centre-sud" },
  { code: "tn-71", fr: "Gafsa", ar: "قفصة", zone: "centre-sud" },
  { code: "tn-72", fr: "Tozeur", ar: "توزر", zone: "centre-sud" },
  { code: "tn-73", fr: "Kébili", ar: "قبلي", zone: "centre-sud" },
  { code: "tn-81", fr: "Gabès", ar: "قابس", zone: "centre-sud" },
  { code: "tn-82", fr: "Médenine", ar: "مدنين", zone: "centre-sud" },
  { code: "tn-83", fr: "Tataouine", ar: "تطاوين", zone: "centre-sud" },
];

export const GOUVERNORAT_NAMES: Record<string, { fr: string; ar: string }> =
  Object.fromEntries(GOUVERNORATS.map((g) => [g.code, { fr: g.fr, ar: g.ar }]));
