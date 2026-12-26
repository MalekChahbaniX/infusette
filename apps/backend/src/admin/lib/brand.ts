import { useEffect, useState } from "react"

/** Couleur des graphiques : teal Infusette (clair) ou sa version claire (thème sombre). */
export const CHART_COLOR = { light: "#00545E", dark: "#4FB3BD" }

const isDark = () =>
  typeof document !== "undefined" && document.documentElement.classList.contains("dark")

/** Suit le thème clair / sombre du dashboard. */
export function useChartColor() {
  const [dark, setDark] = useState(isDark)
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(isDark()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])
  return dark ? CHART_COLOR.dark : CHART_COLOR.light
}
