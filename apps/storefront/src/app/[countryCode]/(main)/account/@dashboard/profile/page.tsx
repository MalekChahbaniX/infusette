import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { getI18n } from "@lib/i18n/server"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import ProfilePhone from "@modules/account/components/profile-phone"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.account.profile.metaTitle, robots: { index: false } }
}

export default async function Profile() {
  const customer = await retrieveCustomer()
  const { t } = await getI18n()

  if (!customer) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="profile-page-wrapper">
      <div className="mb-6 flex flex-col gap-y-2">
        <h1 className="text-2xl font-semibold text-canari">{t.account.profile.title}</h1>
        <p className="text-sm text-nuit/70">{t.account.profile.text}</p>
      </div>
      <div className="flex flex-col gap-y-6 w-full rounded-3xl bg-white p-6">
        <ProfileName customer={customer} />
        <Divider />
        <ProfileEmail customer={customer} />
        <Divider />
        <ProfilePhone customer={customer} />
      </div>
    </div>
  )
}

const Divider = () => <div className="w-full h-px bg-canari/10" />
