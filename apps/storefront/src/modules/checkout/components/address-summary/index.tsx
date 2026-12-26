import { HttpTypes } from "@medusajs/types"

import { gouvernoratName } from "@lib/gouvernorats"
import { getI18n } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Rappel des coordonnées (étapes 2 et 3), avec lien « Modifier ». */
export default async function AddressSummary({ cart }: { cart: HttpTypes.StoreCart }) {
  const { t, lang } = await getI18n()
  const address = cart.shipping_address
  if (!address) return null

  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl bg-beige p-5 text-sm" data-testid="shipping-address-summary">
      <div className="flex flex-col gap-y-1 text-nuit/80">
        <span className="font-semibold text-canari">{t.checkout.deliveryAddress}</span>
        <span>
          {address.first_name} {address.last_name}
        </span>
        <span>
          {address.address_1}
          {address.address_2 ? `, ${address.address_2}` : ""}
        </span>
        <span>
          {[address.city, gouvernoratName(address.province, lang), address.postal_code]
            .filter(Boolean)
            .join(", ")}
        </span>
        <span dir="ltr" className="self-start">{address.phone}</span>
        <span>{cart.email}</span>
      </div>
      <LocalizedClientLink
        href="/checkout?step=address"
        className="shrink-0 font-semibold text-canari underline-offset-4 hover:underline"
        data-testid="edit-address-button"
      >
        {t.checkout.edit}
      </LocalizedClientLink>
    </div>
  )
}
