"use client"

import { ArrowRightOnRectangle } from "@medusajs/icons"
import { useParams, usePathname } from "next/navigation"

import { signout } from "@lib/data/customer"
import { useI18n } from "@lib/i18n/client"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const AccountNav = ({ customer: _customer }: { customer: HttpTypes.StoreCustomer | null }) => {
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }
  const { t } = useI18n()
  const n = t.account.nav

  const links = [
    { href: "/account", label: n.overview, testId: "overview-link" },
    { href: "/account/profile", label: n.profile, testId: "profile-link" },
    { href: "/account/addresses", label: n.addresses, testId: "addresses-link" },
    { href: "/account/orders", label: n.orders, testId: "orders-link" },
  ]
  const current = route?.split(`/${countryCode}`)[1] || "/"
  const isActive = (href: string) =>
    href === "/account" ? current === href : current.startsWith(href)

  return (
    <nav data-testid="account-nav">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-nuit/50">
        {t.account.title}
      </p>
      <ul className="flex small:flex-col gap-2 overflow-x-auto [scrollbar-width:none]">
        {links.map((link) => (
          <li key={link.href} className="shrink-0">
            <LocalizedClientLink
              href={link.href}
              data-testid={link.testId}
              className={clx(
                "block rounded-full small:rounded-xl px-4 py-2 text-sm whitespace-nowrap",
                isActive(link.href)
                  ? "bg-canari text-creme font-semibold"
                  : "bg-white text-nuit/80 hover:text-canari"
              )}
            >
              {link.label}
            </LocalizedClientLink>
          </li>
        ))}
        <li className="shrink-0">
          <button
            type="button"
            onClick={() => signout(countryCode)}
            data-testid="logout-button"
            className="flex items-center gap-2 rounded-full small:rounded-xl px-4 py-2 text-sm whitespace-nowrap text-nuit/60 hover:text-canari"
          >
            <ArrowRightOnRectangle />
            {n.logout}
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default AccountNav
