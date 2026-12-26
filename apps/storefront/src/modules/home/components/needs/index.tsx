import { getI18n } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Besoin → coffret correspondant (handles Medusa). */
const NEEDS = [
  { key: "cycle", handle: "self-care-rituals", className: "bg-pack-selfcare text-creme" },
  { key: "digestion", handle: "digestion", className: "bg-sauge text-nuit" },
  { key: "stress", handle: "relaxation", className: "bg-canari text-creme" },
  { key: "focus", handle: "concentration", className: "bg-pack-concentration text-nuit" },
] as const

export default async function Needs() {
  const { t } = await getI18n()

  return (
    <section className="content-container py-16 small:py-24">
      <div className="mb-10 max-w-2xl">
        <h2 className="text-2xl small:text-3xl font-semibold text-canari">
          {t.home.needsTitle}
        </h2>
        <p className="mt-2 text-nuit/70">{t.home.needsText}</p>
      </div>
      <ul className="grid grid-cols-2 small:grid-cols-4 gap-4">
        {NEEDS.map((need) => (
          <li key={need.key}>
            <LocalizedClientLink
              href={`/products/${need.handle}`}
              className={`group flex h-32 small:h-40 flex-col justify-between rounded-2xl p-5 transition-transform hover:-translate-y-1 ${need.className}`}
            >
              <span className="text-lg small:text-xl font-semibold leading-snug">
                {t.home.needs[need.key]}
              </span>
              <span
                aria-hidden
                className="self-end text-2xl transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
              >
                →
              </span>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
