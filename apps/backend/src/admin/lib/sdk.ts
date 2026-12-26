import Medusa from "@medusajs/js-sdk"

/** Client API pour les extensions du dashboard (session de l'admin connecté). */
export const sdk = new Medusa({
  baseUrl: import.meta.env.VITE_BACKEND_URL || "/",
  debug: import.meta.env.DEV,
  auth: { type: "session" },
})
