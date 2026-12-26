import { getI18n } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"

/** Raccourcis de recherche par symptôme. */
export default async function SearchSuggestions({ inverted }: { inverted?: boolean }) {
  const { t } = await getI18n()

  return (
    <div className="flex flex-col gap-y-3">
      <span className={clx("text-xs uppercase tracking-widest", inverted ? "text-sauge" : "text-canari/70")}>
        {t.search.suggestions}
      </span>
      <ul className="flex flex-wrap justify-center gap-2">
        {t.search.suggestionList.map((term) => (
          <li key={term}>
            <LocalizedClientLink
              href={`/search?q=${encodeURIComponent(term)}`}
              className={clx(
                "inline-block rounded-full border px-4 py-1.5 text-sm transition-colors",
                inverted
                  ? "border-creme/30 text-creme hover:bg-creme hover:text-canari"
                  : "border-canari/25 text-canari hover:bg-canari hover:text-creme"
              )}
            >
              {term}
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
