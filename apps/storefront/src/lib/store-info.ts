import "server-only"

/**
 * Coordonnées affichées sur la page Contact. Lues à l'exécution (pas besoin
 * de reconstruire l'image) : STORE_PHONE, STORE_WHATSAPP, STORE_EMAIL,
 * STORE_ADDRESS. Une valeur vide masque la ligne correspondante.
 */
export function getStoreInfo() {
  const clean = (value?: string) => value?.trim() || null
  const whatsapp = clean(process.env.STORE_WHATSAPP)
  return {
    phone: clean(process.env.STORE_PHONE),
    whatsapp,
    whatsappUrl: whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, "")}` : null,
    email: clean(process.env.STORE_EMAIL),
    address: clean(process.env.STORE_ADDRESS),
  }
}
