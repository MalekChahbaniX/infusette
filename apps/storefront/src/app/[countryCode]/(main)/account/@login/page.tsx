import { Metadata } from "next"

import { retrieveCustomer } from "@lib/data/customer"
import { getI18n } from "@lib/i18n/server"
import LoginTemplate from "@modules/account/templates/login-template"

// Les deux emplacements (@login, @dashboard) fournissent un titre : celui-ci
// l'emporte, donc il suit l'état de connexion.
export async function generateMetadata(): Promise<Metadata> {
  const [{ t }, customer] = await Promise.all([getI18n(), retrieveCustomer().catch(() => null)])
  return {
    // Titre absolu : le modèle « … | Infusette » ne s'applique pas aux emplacements parallèles.
    title: {
      absolute: `${customer ? t.account.overview.metaTitle : t.account.login.metaTitle} | Infusette`,
    },
    robots: { index: false },
  }
}

export default function Login() {
  return <LoginTemplate />
}
