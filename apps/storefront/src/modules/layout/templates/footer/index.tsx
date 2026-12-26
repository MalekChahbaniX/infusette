import { getFeatures } from "@lib/data/features"
import { getI18n } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Liens réseaux sociaux : renseigner les URL dans .env.local (masqués sinon). */
const SOCIAL_LINKS = [
  { name: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL, icon: "/brand/facebook.svg" },
  { name: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL, icon: "/brand/instagram.svg" },
].filter((link): link is { name: string; href: string; icon: string } => Boolean(link.href))

export default async function Footer() {
  const [{ t }, features] = await Promise.all([getI18n(), getFeatures()])

  const columns = [
    {
      title: t.footer.shop,
      links: [
        { label: t.footer.allProducts, href: "/store" },
        ...(features.symptom_search ? [{ label: t.nav.search, href: "/search" }] : []),
        ...(features.customer_accounts ? [{ label: t.nav.account, href: "/account" }] : []),
      ],
    },
    {
      title: t.footer.help,
      links: [
        { label: t.footer.shipping, href: "/shipping" },
        { label: t.footer.returns, href: "/returns" },
        { label: t.footer.terms, href: "/terms" },
        { label: t.footer.privacy, href: "/privacy" },
        { label: t.footer.contact, href: "/contact" },
      ],
    },
  ]

  return (
    <footer className="w-full bg-canari text-creme">
      <div className="content-container flex flex-col w-full">
        <div className="flex flex-col gap-y-10 small:flex-row items-start justify-between py-16 small:py-20">
          <div className="max-w-xs flex flex-col gap-y-4">
            <LocalizedClientLink href="/" aria-label={t.nav.homeLabel}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo.svg"
                alt="Infusette"
                width={176}
                height={64}
                className="h-14 w-auto brightness-0 invert"
              />
            </LocalizedClientLink>
            <p className="text-sm text-creme/80 leading-relaxed">{t.footer.tagline}</p>
            {SOCIAL_LINKS.length > 0 && (
              <div className="flex flex-col gap-y-2">
                <span className="text-xs uppercase tracking-widest text-sauge">
                  {t.footer.follow}
                </span>
                <div className="flex gap-x-3">
                  {SOCIAL_LINKS.map((link) => (
                    <a
                      key={link.name}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={link.name}
                      className="opacity-80 hover:opacity-100"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={link.icon} alt="" width={24} height={24} className="brightness-0 invert" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-x-16 gap-y-10">
            {columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-y-3">
                <span className="text-xs uppercase tracking-widest text-sauge">
                  {column.title}
                </span>
                <ul className="flex flex-col gap-y-2 text-sm text-creme/85">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <LocalizedClientLink className="hover:text-creme" href={link.href}>
                        {link.label}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="flex w-full py-6 border-t border-creme/15 text-xs text-creme/60">
          © {new Date().getFullYear()} Infusette. {t.footer.rights}
        </div>
      </div>
    </footer>
  )
}
