"use client"

import { Popover, PopoverButton, PopoverPanel, Transition } from "@headlessui/react"
import { BarsThree, XMark } from "@medusajs/icons"
import { Fragment } from "react"

import { useFeatures, useI18n } from "@lib/i18n/client"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import LanguageSwitch from "../language-switch"

/** Menu mobile (les liens sont dans la barre sur grand écran). */
const SideMenu = () => {
  const { t } = useI18n()
  const features = useFeatures()

  const items = [
    { name: t.nav.home, href: "/", id: "home" },
    { name: t.nav.shop, href: "/store", id: "store" },
    features.symptom_search !== false && { name: t.nav.search, href: "/search", id: "search" },
    features.customer_accounts !== false && { name: t.nav.account, href: "/account", id: "account" },
    { name: t.nav.cart, href: "/cart", id: "cart" },
  ].filter((item): item is { name: string; href: string; id: string } => Boolean(item))

  return (
    <div className="h-full flex items-center">
      <Popover className="h-full flex">
        {({ open, close }) => (
          <>
            <PopoverButton
              data-testid="nav-menu-button"
              aria-label={t.nav.menu}
              className="relative h-full flex items-center focus:outline-none text-canari"
            >
              <BarsThree />
            </PopoverButton>

            {open && (
              <div
                className="fixed inset-0 z-[50] bg-nuit/30 pointer-events-auto"
                onClick={close}
                data-testid="side-menu-backdrop"
              />
            )}

            <Transition
              show={open}
              as={Fragment}
              enter="transition ease-out duration-150"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <PopoverPanel className="fixed inset-y-0 start-0 z-[51] w-[85vw] max-w-sm">
                <div
                  data-testid="nav-menu-popup"
                  className="flex flex-col h-full bg-canari text-creme justify-between p-6"
                >
                  <div className="flex justify-end">
                    <button
                      data-testid="close-menu-button"
                      onClick={close}
                      aria-label={t.nav.close}
                    >
                      <XMark />
                    </button>
                  </div>
                  <ul className="flex flex-col gap-6 items-start">
                    {items.map((item) => (
                      <li key={item.id}>
                        <LocalizedClientLink
                          href={item.href}
                          className="text-3xl leading-10 hover:text-sauge"
                          onClick={close}
                          data-testid={`${item.id}-link`}
                        >
                          {item.name}
                        </LocalizedClientLink>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-col gap-y-6">
                    <LanguageSwitch className="self-start border-creme/40 [&_button:not([aria-pressed=true])]:text-creme [&_button[aria-pressed=true]]:bg-creme [&_button[aria-pressed=true]]:text-canari" />
                    <p className="text-xs text-creme/70">
                      © {new Date().getFullYear()} Infusette
                    </p>
                  </div>
                </div>
              </PopoverPanel>
            </Transition>
          </>
        )}
      </Popover>
    </div>
  )
}

export default SideMenu
