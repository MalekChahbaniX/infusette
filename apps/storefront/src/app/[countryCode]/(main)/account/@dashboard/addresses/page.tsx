import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { getI18n } from "@lib/i18n/server"
import AddressBook from "@modules/account/components/address-book"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.account.addresses.metaTitle, robots: { index: false } }
}

export default async function Addresses() {
  const customer = await retrieveCustomer()
  const { t } = await getI18n()

  if (!customer) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="addresses-page-wrapper">
      <div className="mb-6 flex flex-col gap-y-2">
        <h1 className="text-2xl font-semibold text-canari">{t.account.addresses.title}</h1>
        <p className="text-sm text-nuit/70">{t.account.addresses.text}</p>
      </div>
      <AddressBook customer={customer} />
    </div>
  )
}
