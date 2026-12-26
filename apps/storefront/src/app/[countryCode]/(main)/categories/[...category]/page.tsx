import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCategoryByHandle } from "@lib/data/categories"
import { listAllProducts } from "@lib/data/products"
import ProductListing from "@modules/store/templates/product-listing"

type Props = { params: Promise<{ category: string[]; countryCode: string }> }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category } = await props.params
  const productCategory = await getCategoryByHandle(category).catch(() => null)
  if (!productCategory) notFound()
  return { title: productCategory.name, description: productCategory.description ?? undefined }
}

export default async function CategoryPage(props: Props) {
  const { category, countryCode } = await props.params
  const productCategory = await getCategoryByHandle(category).catch(() => null)
  if (!productCategory) notFound()

  const products = await listAllProducts(countryCode, { category_id: [productCategory.id] })
  return (
    <ProductListing
      title={productCategory.name}
      description={productCategory.description}
      products={products}
    />
  )
}
