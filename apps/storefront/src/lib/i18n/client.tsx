"use client"

import { createContext, useContext } from "react"

import type { Features } from "@lib/data/features"
import { DEFAULT_LANG, dirOf, getDictionary, type Lang } from "."

type Shared = { lang: Lang; features: Features | null }

const I18nContext = createContext<Shared>({ lang: DEFAULT_LANG, features: null })

/** Fournit la langue et les interrupteurs aux composants client (layout racine). */
export function I18nProvider({
  lang,
  features,
  children,
}: Shared & { children: React.ReactNode }) {
  return <I18nContext.Provider value={{ lang, features }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const { lang } = useContext(I18nContext)
  return { lang, dir: dirOf(lang), t: getDictionary(lang) }
}

/** Interrupteurs de la page « Fonctionnalités » (null = valeurs par défaut). */
export function useFeatures(): Partial<Features> {
  return useContext(I18nContext).features ?? {}
}
