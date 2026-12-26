import { getI18n } from "@lib/i18n/server"

export default async function About() {
  const { t } = await getI18n()

  return (
    <section id="a-propos" className="bg-beige scroll-mt-24">
      <div className="content-container grid grid-cols-1 small:grid-cols-2 gap-12 py-16 small:py-24">
        <div className="flex flex-col gap-y-4">
          <h2 className="text-2xl small:text-3xl font-semibold text-canari">
            {t.home.aboutTitle}
          </h2>
          <p className="text-nuit/80 leading-relaxed">{t.home.aboutText}</p>
        </div>
        <ul className="grid grid-cols-2 gap-6">
          {t.home.values.map((value) => (
            <li key={value.title} className="rounded-2xl bg-creme p-5">
              <h3 className="font-semibold text-canari">{value.title}</h3>
              <p className="mt-1 text-sm text-nuit/70">{value.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
