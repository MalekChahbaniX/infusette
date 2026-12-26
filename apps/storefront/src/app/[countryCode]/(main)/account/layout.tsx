import { redirect } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { getFeatures } from "@lib/data/features"
// TODO: Re-add Toaster component when needed
import AccountLayout from "@modules/account/templates/account-layout"

export default async function AccountPageLayout({
  dashboard,
  login,
  params,
}: {
  dashboard?: React.ReactNode
  login?: React.ReactNode
  params: Promise<{ countryCode: string }>
}) {
  // Comptes désactivés dans le dashboard : commande en invitée uniquement.
  if (!(await getFeatures()).customer_accounts) {
    redirect(`/${(await params).countryCode}`)
  }

  const customer = await retrieveCustomer().catch(() => null)

  return (
    <AccountLayout customer={customer}>
      {customer ? dashboard : login}
      {/* TODO: Re-add Toaster component when needed */}
    </AccountLayout>
  )
}
