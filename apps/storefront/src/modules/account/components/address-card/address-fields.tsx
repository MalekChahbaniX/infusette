"use client"

import { GOUVERNORATS } from "@lib/gouvernorats"
import { useI18n } from "@lib/i18n/client"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import NativeSelect from "@modules/common/components/native-select"

/** Champs d'une adresse tunisienne (mêmes champs que le checkout). */
export default function AddressFields({
  address,
}: {
  address?: HttpTypes.StoreCustomerAddress
}) {
  const { t, lang } = useI18n()
  const c = t.checkout
  const gouvernorats = [...GOUVERNORATS].sort((a, b) => a[lang].localeCompare(b[lang], lang))

  return (
    <div className="flex flex-col gap-y-2">
      <input type="hidden" name="country_code" value="tn" />
      <div className="grid grid-cols-2 gap-x-2">
        <Input
          label={c.firstName}
          name="first_name"
          required
          autoComplete="given-name"
          defaultValue={address?.first_name || undefined}
          data-testid="first-name-input"
        />
        <Input
          label={c.lastName}
          name="last_name"
          required
          autoComplete="family-name"
          defaultValue={address?.last_name || undefined}
          data-testid="last-name-input"
        />
      </div>
      <Input
        label={c.phone}
        name="phone"
        type="tel"
        required
        dir="ltr"
        autoComplete="tel"
        defaultValue={address?.phone || undefined}
        data-testid="phone-input"
      />
      <Input
        label={c.address}
        name="address_1"
        required
        autoComplete="address-line1"
        defaultValue={address?.address_1 || undefined}
        data-testid="address-1-input"
      />
      <Input
        label={c.address2}
        name="address_2"
        autoComplete="address-line2"
        defaultValue={address?.address_2 || undefined}
        data-testid="address-2-input"
      />
      <NativeSelect
        name="province"
        required
        placeholder={c.chooseGouvernorat}
        defaultValue={address?.province || ""}
        aria-label={c.gouvernorat}
        data-testid="province-select"
      >
        {gouvernorats.map((g) => (
          <option key={g.code} value={g.code}>
            {g[lang]}
          </option>
        ))}
      </NativeSelect>
      <div className="grid grid-cols-2 gap-x-2">
        <Input
          label={c.city}
          name="city"
          required
          autoComplete="address-level2"
          defaultValue={address?.city || undefined}
          data-testid="city-input"
        />
        <Input
          label={c.postalCode}
          name="postal_code"
          inputMode="numeric"
          autoComplete="postal-code"
          defaultValue={address?.postal_code || undefined}
          data-testid="postal-code-input"
        />
      </div>
    </div>
  )
}
