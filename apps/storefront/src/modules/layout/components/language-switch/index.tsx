"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"

import { updateLocale } from "@lib/data/locale-actions"
import { useFeatures, useI18n } from "@lib/i18n/client"
import { LOCALE_CODES, type Lang } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"

/** Bascule FR / العربية : enregistre la locale (cookie + panier) puis recharge. */
export default function LanguageSwitch({ className }: { className?: string }) {
  const { lang, t } = useI18n()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const features = useFeatures()

  const choose = (next: Lang) => {
    if (next === lang) return
    startTransition(async () => {
      await updateLocale(LOCALE_CODES[next])
      router.refresh()
    })
  }

  if (features.arabic_language === false) return null

  return (
    <div
      role="group"
      aria-label={t.lang.label}
      className={clx(
        "flex items-center rounded-full border border-canari/30 p-0.5 text-xs",
        isPending && "opacity-60",
        className
      )}
    >
      {(["fr", "ar"] as const).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          onClick={() => choose(code)}
          disabled={isPending}
          aria-pressed={lang === code}
          className={clx(
            "rounded-full px-2.5 py-1 transition-colors",
            lang === code
              ? "bg-canari text-creme"
              : "text-canari hover:bg-canari-20",
            code === "ar" ? "font-arabic" : "font-sans"
          )}
          data-testid={`lang-${code}`}
        >
          {code === "fr" ? "FR" : "عربي"}
        </button>
      ))}
    </div>
  )
}
