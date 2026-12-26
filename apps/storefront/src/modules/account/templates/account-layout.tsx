import React from "react"

import { HttpTypes } from "@medusajs/types"
import { getI18n } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import AccountNav from "../components/account-nav"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout = async ({ customer, children }: AccountLayoutProps) => {
  const { t } = await getI18n()

  return (
    <div className="flex-1 small:py-12" data-testid="account-page">
      <div className="content-container max-w-5xl mx-auto flex flex-col">
        <div className="grid grid-cols-1 small:grid-cols-[220px_1fr] gap-8 py-8">
          <div>{customer && <AccountNav customer={customer} />}</div>
          <div className="flex-1 min-w-0">{children}</div>
        </div>
        <div className="mb-12 flex flex-col small:flex-row small:items-center justify-between gap-4 rounded-3xl bg-beige p-6">
          <div>
            <h3 className="text-lg font-semibold text-canari">{t.account.help.title}</h3>
            <p className="text-sm text-nuit/70">{t.account.help.text}</p>
          </div>
          <LocalizedClientLink
            href="/contact"
            className="self-start small:self-auto rounded-full bg-canari px-6 py-2 text-sm font-semibold text-creme hover:bg-nuit"
          >
            {t.account.help.contact}
          </LocalizedClientLink>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
