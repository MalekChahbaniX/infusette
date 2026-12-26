import type { LegalPage } from "@lib/content/legal"

/** Mise en page commune des pages d'information (livraison, CGV…). */
export const PolicyPage = ({
  title,
  intro,
  updated,
  children,
}: {
  title: string
  intro?: string
  updated?: string
  children?: React.ReactNode
}) => (
  <div className="content-container max-w-3xl py-10 small:py-16" data-testid="policy-page">
    <h1 className="text-3xl small:text-4xl font-semibold text-canari">{title}</h1>
    {intro && <p className="mt-4 text-lg text-nuit/75 leading-relaxed">{intro}</p>}
    {updated && <p className="mt-2 text-xs text-nuit/50">{updated}</p>}
    <div className="mt-8 flex flex-col gap-6">{children}</div>
  </div>
)

/** Sections de texte (titre, paragraphes, liste). */
export const LegalSections = ({ page }: { page: LegalPage }) => (
  <>
    {page.sections.map((section) => (
      <section key={section.title} className="rounded-3xl bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-canari">{section.title}</h2>
        {section.paragraphs?.map((p) => (
          <p key={p} className="mb-2 last:mb-0 text-nuit/80 leading-relaxed">
            {p}
          </p>
        ))}
        {section.list && (
          <ul className="mt-1 list-disc ps-5 text-nuit/80 leading-relaxed marker:text-canari">
            {section.list.map((item) => (
              <li key={item} className="mb-1">
                {item}
              </li>
            ))}
          </ul>
        )}
      </section>
    ))}
  </>
)
