import { getI18n } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"

export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  const { t } = await getI18n()

  return (
    <div className="w-full bg-creme relative small:min-h-screen">
      <div className="h-16 small:h-20 border-b border-canari/10 bg-creme">
        <nav className="flex h-full items-center content-container justify-between text-sm text-canari">
          <LocalizedClientLink
            href="/cart"
            className="flex items-center gap-x-2 flex-1 basis-0 hover:text-nuit"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90 rtl:-rotate-90" size={16} />
            <span>{t.checkout.back}</span>
          </LocalizedClientLink>
          <LocalizedClientLink href="/" aria-label={t.nav.homeLabel} data-testid="store-link">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo.svg" alt="Infusette" width={132} height={48} className="h-10 small:h-12 w-auto" />
          </LocalizedClientLink>
          <span className="flex-1 basis-0 text-end text-xs text-nuit/50">🔒 {t.checkout.secure}</span>
        </nav>
      </div>
      <div className="relative" data-testid="checkout-container">
        {children}
      </div>
    </div>
  )
}
