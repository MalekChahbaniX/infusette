import { getI18n } from "@lib/i18n/server"

/** Page affichée quand le « Mode maintenance » est activé dans le dashboard. */
export default async function Maintenance() {
  const { t } = await getI18n()

  return (
    <div className="min-h-[100dvh] bg-creme flex flex-col items-center justify-center gap-y-6 px-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo.svg" alt="Infusette" width={176} height={64} className="h-16 w-auto" />
      <h1 className="text-2xl small:text-3xl font-semibold text-canari">{t.maintenance.title}</h1>
      <p className="max-w-md text-nuit/70">{t.maintenance.text}</p>
    </div>
  )
}
