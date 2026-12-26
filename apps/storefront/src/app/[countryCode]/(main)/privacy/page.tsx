import { Metadata } from "next"

import { getLegalPage, LEGAL_UPDATED } from "@lib/content/legal"
import { getI18n } from "@lib/i18n/server"
import { formatDate } from "@modules/account/lib"
import { LegalSections, PolicyPage } from "@modules/policies/templates"

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getI18n()
  const page = getLegalPage("privacy", lang)
  return { title: page.title, description: page.intro }
}

export default async function PrivacyPage() {
  const { t, lang } = await getI18n()
  const page = getLegalPage("privacy", lang)

  return (
    <PolicyPage title={page.title} intro={page.intro} updated={t.pages.updated(formatDate(LEGAL_UPDATED, lang))}>
      <LegalSections page={page} />
    </PolicyPage>
  )
}
