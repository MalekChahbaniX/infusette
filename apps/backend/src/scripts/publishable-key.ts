import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

/**
 * Affiche la clé publique (publishable key) à donner au storefront
 * (variable MEDUSA_PUBLISHABLE_KEY). Ce n'est pas un secret : elle identifie
 * le canal de vente.
 *   npx medusa exec ./src/scripts/publishable-key.ts
 */
export default async function publishableKey({ container }: ExecArgs) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "api_key",
    fields: ["token", "title", "revoked_at"],
    filters: { type: "publishable" },
  })
  const active = data.filter((key) => !key.revoked_at)
  if (!active.length) {
    console.log("Aucune clé publique : créez-en une dans le dashboard (Settings → Publishable API Keys).")
    return
  }
  for (const key of active) {
    console.log(`${key.title}: ${key.token}`)
  }
}
