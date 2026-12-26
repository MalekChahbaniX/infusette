import { Metadata } from "next"

import { getLegalPage, LEGAL_UPDATED } from "@lib/content/legal"
import { getDeliveryRates } from "@lib/data/delivery-rates"
import { gouvernoratName } from "@lib/gouvernorats"
import { getI18n } from "@lib/i18n/server"
import { convertToLocale } from "@lib/util/money"
import { formatDate } from "@modules/account/lib"
import { LegalSections, PolicyPage } from "@modules/policies/templates"

const ZONE_AR: Record<string, string> = {
  "Grand Tunis": "تونس الكبرى",
  "Nord & Sahel": "الشمال والساحل",
  "Centre & Sud": "الوسط والجنوب",
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getI18n()
  const page = getLegalPage("shipping", lang)
  return { title: page.title, description: page.intro }
}

export default async function ShippingPage() {
  const [{ t, lang }, rates] = await Promise.all([getI18n(), getDeliveryRates()])
  const page = getLegalPage("shipping", lang)
  const r = t.pages.rates
  const money = (amount: number) => convertToLocale({ amount, currency_code: rates?.currency_code ?? "tnd" })

  return (
    <PolicyPage title={page.title} intro={page.intro} updated={t.pages.updated(formatDate(LEGAL_UPDATED, lang))}>
      <section className="rounded-3xl bg-beige p-6" data-testid="delivery-rates">
        <h2 className="mb-4 text-lg font-semibold text-canari">{r.title}</h2>
        {rates?.zones.length ? (
          <div className="flex flex-col gap-4">
            {rates.zones.map((zone) => (
              <div key={zone.name} className="rounded-2xl bg-white p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-canari">
                    {lang === "ar" ? (ZONE_AR[zone.name] ?? zone.name) : zone.name}
                  </h3>
                  {zone.rates[0] && (
                    <span className="text-sm text-nuit/60">{r.from(money(zone.rates[0].price))}</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-nuit/60">
                  {zone.gouvernorats.map((code) => gouvernoratName(code, lang)).sort((a, b) => a.localeCompare(b, lang)).join(lang === "ar" ? "، " : ", ")}
                </p>
                <ul className="mt-3 divide-y divide-canari/10 text-sm">
                  {zone.rates.map((rate) => (
                    <li key={rate.carrier} className="flex justify-between py-2">
                      <span>{rate.carrier}</span>
                      <span className="font-semibold">{money(rate.price)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-nuit/70">{r.unavailable}</p>
        )}
      </section>
      <LegalSections page={page} />
    </PolicyPage>
  )
}
