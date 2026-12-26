import { Metadata } from "next"

import { getI18n } from "@lib/i18n/server"
import { getStoreInfo } from "@lib/store-info"
import ContactForm from "@modules/contact/components/contact-form"
import { PolicyPage } from "@modules/policies/templates"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.pages.contact.title, description: t.pages.contact.intro }
}

export default async function ContactPage() {
  const { t } = await getI18n()
  const c = t.pages.contact
  const info = getStoreInfo()

  const details = [
    info.phone && { label: c.phone, value: info.phone, href: `tel:${info.phone.replace(/\s/g, "")}`, ltr: true },
    info.whatsapp && { label: c.whatsapp, value: info.whatsapp, href: info.whatsappUrl!, ltr: true },
    info.email && { label: c.email, value: info.email, href: `mailto:${info.email}`, ltr: true },
    info.address && { label: c.address, value: info.address },
    { label: c.hours, value: c.hoursValue },
  ].filter(Boolean) as { label: string; value: string; href?: string; ltr?: boolean }[]

  return (
    <PolicyPage title={c.title} intro={c.intro}>
      <div className="grid grid-cols-1 small:grid-cols-[1fr_280px] gap-6 items-start">
        <section className="rounded-3xl bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-canari">{c.formTitle}</h2>
          <ContactForm />
        </section>
        <section className="rounded-3xl bg-beige p-6" data-testid="contact-details">
          <h2 className="mb-4 text-lg font-semibold text-canari">{c.detailsTitle}</h2>
          <dl className="flex flex-col gap-3 text-sm">
            {details.map((d) => (
              <div key={d.label}>
                <dt className="text-nuit/60">{d.label}</dt>
                <dd className="font-semibold text-nuit">
                  {d.href ? (
                    <a href={d.href} dir={d.ltr ? "ltr" : undefined} className="hover:text-canari underline-offset-2 hover:underline">
                      {d.value}
                    </a>
                  ) : (
                    d.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="rounded-3xl bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-canari">{c.faqTitle}</h2>
        <div className="divide-y divide-canari/10">
          {c.faq.map((item) => (
            <details key={item.q} className="group py-3">
              <summary className="cursor-pointer list-none font-semibold text-nuit flex justify-between gap-4">
                {item.q}
                <span className="text-canari transition group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm text-nuit/75 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </PolicyPage>
  )
}
