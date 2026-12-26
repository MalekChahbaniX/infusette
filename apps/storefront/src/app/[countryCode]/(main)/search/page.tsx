import { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import { getFeatures } from "@lib/data/features"

import { listAllProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { searchProducts } from "@lib/i18n/product-content"
import { getI18n } from "@lib/i18n/server"
import ProductGrid from "@modules/products/components/product-grid"
import SearchForm from "@modules/search/components/search-form"
import SearchSuggestions from "@modules/search/components/search-suggestions"

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

const getQuery = (q?: string | string[]) =>
  (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 200) ?? ""

export async function generateMetadata(props: Props): Promise<Metadata> {
  const query = getQuery((await props.searchParams).q)
  const { t } = await getI18n()
  return {
    title: query ? t.search.resultsFor(query) : t.search.title,
    robots: { index: false, follow: true },
  }
}

/**
 * Recherche par symptôme, plante ou besoin, en français et en arabe
 * (ex. « ballonnements », « insomnie », « أرق »). Voir searchProducts().
 */
export default async function SearchPage(props: Props) {
  const { countryCode } = await props.params
  // Recherche par symptôme désactivée dans le dashboard : on renvoie vers la boutique.
  if (!(await getFeatures()).symptom_search) {
    redirect(`/${countryCode}/store`)
  }
  const query = getQuery((await props.searchParams).q)

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  const [{ t }, products] = await Promise.all([
    getI18n(),
    query ? listAllProducts(countryCode) : Promise.resolve([]),
  ])
  const results = query ? searchProducts(products, query) : []

  return (
    <div className="content-container py-10 small:py-16" data-testid="search-container">
      <h1 className="text-3xl small:text-4xl font-semibold text-canari mb-6">
        {query ? t.search.resultsFor(query) : t.search.title}
      </h1>
      <SearchForm countryCode={countryCode} defaultValue={query} className="mb-8 max-w-xl" />
      {query && results.length > 0 && (
        <>
          <p className="text-sm text-nuit/60 mb-6">{t.search.count(results.length)}</p>
          <ProductGrid products={results} data-testid="search-results" />
        </>
      )}
      {query && results.length === 0 && (
        <p className="text-nuit/70 mb-6">{t.search.none}</p>
      )}
      {(!query || results.length === 0) && (
        <div className="mt-6 flex">
          <SearchSuggestions />
        </div>
      )}
    </div>
  )
}
