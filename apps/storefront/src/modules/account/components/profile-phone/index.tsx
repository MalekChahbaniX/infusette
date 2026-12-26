"use client"

import React, { useActionState, useEffect } from "react"

import { updateCustomer } from "@lib/data/customer"
import { useI18n } from "@lib/i18n/client"
import { normalizeTunisianPhone } from "@lib/util/phone"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"

import AccountInfo from "../account-info"

const ProfilePhone = ({ customer }: { customer: HttpTypes.StoreCustomer }) => {
  const { t } = useI18n()
  const p = t.account.profile
  const [successState, setSuccessState] = React.useState(false)

  const updateCustomerPhone = async (_state: Record<string, unknown>, formData: FormData) => {
    const phone = normalizeTunisianPhone((formData.get("phone") as string) || "")
    if (!phone) {
      return { success: false, error: t.account.errors.phone }
    }
    try {
      await updateCustomer({ phone })
      return { success: true, error: null }
    } catch {
      return { success: false, error: t.account.errors.generic }
    }
  }

  const [state, formAction] = useActionState(updateCustomerPhone, {
    error: null as string | null,
    success: false,
  })

  useEffect(() => {
    setSuccessState(state.success)
  }, [state])

  return (
    <form action={formAction} className="w-full">
      <AccountInfo
        label={p.phone}
        currentInfo={customer.phone ? <span dir="ltr" className="font-semibold">{customer.phone}</span> : p.notSet}
        isSuccess={successState}
        isError={!!state.error}
        errorMessage={state.error || undefined}
        clearState={() => setSuccessState(false)}
        data-testid="account-phone-editor"
      >
        <Input
          label={p.phone}
          name="phone"
          type="tel"
          autoComplete="tel"
          dir="ltr"
          required
          defaultValue={customer.phone ?? ""}
          data-testid="phone-input"
        />
      </AccountInfo>
    </form>
  )
}

export default ProfilePhone
