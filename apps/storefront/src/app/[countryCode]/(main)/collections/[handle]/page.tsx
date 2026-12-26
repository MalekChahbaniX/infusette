import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCollectionByHandle } from "@lib/data/collections"
import { listAllProducts } from "@lib/data/products"
import ProductListing from "@modules/store/templates/product-listing"

type Props = { params: Promise<{ handle: string; countryCode: string }> }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { handle } = await props.params
  const collection = await getCollectionByHandle(handle)
  if (!collection) notFound()
  return { title: collection.title }
}

export default async function CollectionPage(props: Props) {
  const { handle, countryCode } = await props.params
  const collection = await getCollectionByHandle(handle)
  if (!collection) notFound()

  const products = await listAllProducts(countryCode, { collection_id: [collection.id] })
  return <ProductListing title={collection.title} products={products} />
}
