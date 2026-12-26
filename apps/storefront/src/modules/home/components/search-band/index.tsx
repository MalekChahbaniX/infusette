import { getI18n } from "@lib/i18n/server"
import SearchForm from "@modules/search/components/search-form"
import SearchSuggestions from "@modules/search/components/search-suggestions"

export default async function SearchBand({ countryCode }: { countryCode: string }) {
  const { t } = await getI18n()

  return (
    <section className="bg-canari text-creme">
      <div className="content-container flex flex-col items-center gap-y-6 py-16 text-center">
        <h2 className="text-2xl small:text-3xl font-semibold">{t.home.searchTitle}</h2>
        <p className="max-w-xl text-creme/80">{t.home.searchText}</p>
        <SearchForm countryCode={countryCode} className="w-full max-w-xl" inverted />
        <SearchSuggestions inverted />
      </div>
    </section>
  )
}
