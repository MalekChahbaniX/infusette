import { MagnifyingGlass } from "@medusajs/icons"

import { getI18n } from "@lib/i18n/server"
import { clx } from "@modules/common/components/ui"

type SearchFormProps = {
  countryCode: string
  defaultValue?: string
  className?: string
  /** Version claire, pour fond Bleu Canari. */
  inverted?: boolean
}

/** Formulaire GET : fonctionne sans JavaScript (et pour les agents). */
export default async function SearchForm({
  countryCode,
  defaultValue,
  className,
  inverted,
}: SearchFormProps) {
  const { t } = await getI18n()

  return (
    <form
      role="search"
      method="get"
      action={`/${countryCode}/search`}
      className={clx("flex gap-2", className)}
      {...{
        toolname: "search_products",
        tooldescription:
          "Search Infusette products by symptom, plant or need (French or Arabic)",
      }}
    >
      <label htmlFor="search-q" className="sr-only">
        {t.search.label}
      </label>
      <div className="relative flex-1">
        <MagnifyingGlass className="absolute top-1/2 -translate-y-1/2 start-4 text-canari/60" />
        <input
          id="search-q"
          type="search"
          name="q"
          defaultValue={defaultValue}
          placeholder={t.search.placeholder}
          className="h-12 w-full rounded-full border border-canari/20 bg-white ps-11 pe-4 text-sm text-nuit outline-none focus:border-canari focus:ring-2 focus:ring-canari/20"
        />
      </div>
      <button
        type="submit"
        className={clx(
          "h-12 rounded-full px-6 text-sm font-semibold transition-colors",
          inverted
            ? "bg-sauge text-nuit hover:bg-creme"
            : "bg-canari text-creme hover:bg-nuit"
        )}
      >
        {t.search.submit}
      </button>
    </form>
  )
}
