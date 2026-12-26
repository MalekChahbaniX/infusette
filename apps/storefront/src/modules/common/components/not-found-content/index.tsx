import Link from "next/link"

import { getI18n } from "@lib/i18n/server"

/** Contenu des pages 404 (traduit). Liens simples : valables aussi hors /[pays]. */
export default async function NotFoundContent() {
  const { t } = await getI18n()
  const n = t.pages.notFound

  return (
    <div className="content-container flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16 text-center" data-testid="not-found">
      <p className="text-6xl font-semibold text-sauge">404</p>
      <h1 className="text-2xl font-semibold text-canari">{n.title}</h1>
      <p className="max-w-md text-nuit/70">{n.text}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-canari px-6 py-2 text-sm font-semibold text-creme hover:bg-nuit">
          {n.home}
        </Link>
        <Link href="/tn/store" className="rounded-full border border-canari px-6 py-2 text-sm font-semibold text-canari hover:bg-canari hover:text-creme">
          {n.shop}
        </Link>
      </div>
    </div>
  )
}
