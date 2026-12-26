import Image from "next/image"

import { getI18n } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default async function Hero() {
  const { t } = await getI18n()

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="content-container grid grid-cols-1 small:grid-cols-2 items-center gap-8 py-12 small:py-20">
        <div className="flex flex-col gap-y-6 max-w-xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sauge">
            {t.home.eyebrow}
          </span>
          <h1 className="text-4xl small:text-5xl font-semibold leading-tight text-canari">
            {t.home.title}
          </h1>
          <p className="text-base small:text-lg text-nuit/80 leading-relaxed">
            {t.home.text}
          </p>
          <div className="flex flex-wrap gap-3">
            <LocalizedClientLink
              href="/store"
              className="rounded-full bg-canari px-7 py-3 text-sm font-semibold text-creme hover:bg-nuit transition-colors"
            >
              {t.home.ctaShop}
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/search"
              className="rounded-full border border-canari px-7 py-3 text-sm font-semibold text-canari hover:bg-canari-20 transition-colors"
            >
              {t.home.ctaSearch}
            </LocalizedClientLink>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm text-canari">
            {t.home.trust.map((item) => (
              <li key={item} className="flex items-center gap-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sauge" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-[4/3] w-full">
          <Image
            src="/brand/hero-box.webp"
            alt="Coffret Infusette Self Care Rituals"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain"
          />
        </div>
      </div>
    </section>
  )
}
