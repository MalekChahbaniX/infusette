import { Suspense } from "react"

import { getFeatures } from "@lib/data/features"
import { getI18n } from "@lib/i18n/server"
import { MagnifyingGlass, User } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import LanguageSwitch from "@modules/layout/components/language-switch"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [{ t }, features] = await Promise.all([getI18n(), getFeatures()])

  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <header className="relative h-16 small:h-20 mx-auto border-b border-canari/10 bg-creme/95 backdrop-blur">
        <nav className="content-container text-sm text-canari flex items-center justify-between w-full h-full">
          <div className="flex-1 basis-0 h-full flex items-center gap-x-8">
            <div className="h-full small:hidden">
              <SideMenu />
            </div>
            <div className="hidden small:flex items-center gap-x-8 font-medium">
              <LocalizedClientLink href="/store" className="hover:text-nuit">
                {t.nav.shop}
              </LocalizedClientLink>
              <LocalizedClientLink href="/#a-propos" className="hover:text-nuit">
                {t.nav.about}
              </LocalizedClientLink>
            </div>
          </div>

          <div className="flex items-center h-full">
            <LocalizedClientLink
              href="/"
              className="flex items-center"
              data-testid="nav-store-link"
              aria-label={t.nav.homeLabel}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo.svg"
                alt="Infusette"
                width={132}
                height={48}
                className="h-10 small:h-12 w-auto"
              />
            </LocalizedClientLink>
          </div>

          <div className="flex items-center gap-x-4 small:gap-x-6 h-full flex-1 basis-0 justify-end">
            <LanguageSwitch className="hidden xsmall:flex" />
            {features.symptom_search && (
            <LocalizedClientLink
              href="/search"
              aria-label={t.nav.search}
              className="hover:text-nuit"
              data-testid="nav-search-button"
            >
              <MagnifyingGlass />
            </LocalizedClientLink>
            )}
            {features.customer_accounts && (
            <LocalizedClientLink
              className="hidden small:flex hover:text-nuit"
              href="/account"
              aria-label={t.nav.account}
              data-testid="nav-account-link"
            >
              <User />
            </LocalizedClientLink>
            )}
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="hover:text-nuit flex gap-2"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  {t.cart.label(0)}
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
