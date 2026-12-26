"use client"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"
import { HttpTypes } from "@medusajs/types"

import { useI18n } from "@lib/i18n/client"
import { getProductContent } from "@lib/i18n/product-content"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Accordion from "./accordion"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const { lang, t } = useI18n()
  const content = getProductContent(product, lang)

  const tabs = [
    content.ingredients.length > 0 && {
      id: "ingredients",
      label: t.product.ingredients,
      component: (
        <ul className="flex flex-col gap-y-3 py-4 text-sm">
          {content.ingredients.map((ingredient) => (
            <li key={ingredient.name}>
              <span className="font-semibold text-canari">{ingredient.name}</span>
              {ingredient.benefit && (
                <span className="text-nuit/70"> — {ingredient.benefit}</span>
              )}
            </li>
          ))}
        </ul>
      ),
    },
    content.symptoms.length > 0 && {
      id: "helps-with",
      label: t.product.helpsWith,
      component: (
        <ul className="flex flex-wrap gap-2 py-4">
          {content.symptoms.map((symptom) => (
            <li key={symptom}>
              <LocalizedClientLink
                href={`/search?q=${encodeURIComponent(symptom)}`}
                className="inline-block rounded-full border border-canari/25 px-3 py-1 text-xs text-canari hover:bg-canari hover:text-creme"
              >
                {symptom}
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "delivery",
      label: t.product.deliveryTab,
      component: (
        <div className="grid grid-cols-1 gap-y-6 py-4 text-sm">
          {[
            { icon: <FastDelivery />, title: t.product.deliveryTitle, text: t.product.deliveryText },
            { icon: <Refresh />, title: t.product.codTitle, text: t.product.codText },
            { icon: <Back />, title: t.product.naturalTitle, text: t.product.naturalText },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-x-3">
              <span className="text-canari">{item.icon}</span>
              <div>
                <span className="font-semibold text-canari">{item.title}</span>
                <p className="text-nuit/70">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ].filter((tab): tab is { id: string; label: string; component: JSX.Element } => Boolean(tab))

  return (
    <div className="w-full">
      <Accordion type="multiple" defaultValue={[tabs[0]?.id ?? ""]}>
        {tabs.map((tab) => (
          <Accordion.Item key={tab.id} title={tab.label} headingSize="medium" value={tab.id}>
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

export default ProductTabs
