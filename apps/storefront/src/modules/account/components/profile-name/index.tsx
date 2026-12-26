"use client"

import React, { useActionState, useEffect } from "react"

import { updateCustomer } from "@lib/data/customer"
import { useI18n } from "@lib/i18n/client"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"

import AccountInfo from "../account-info"

const ProfileName = ({ customer }: { customer: HttpTypes.StoreCustomer }) => {
  const { t } = useI18n()
  const p = t.account.profile
  const [successState, setSuccessState] = React.useState(false)

  const updateCustomerName = async (_state: Record<string, unknown>, formData: FormData) => {
    try {
      await updateCustomer({
        first_name: formData.get("first_name") as string,
        last_name: formData.get("last_name") as string,
      })
      return { success: true, error: null }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }

  const [state, formAction] = useActionState(updateCustomerName, {
    error: null as string | null,
    success: false,
  })

  useEffect(() => {
    setSuccessState(state.success)
  }, [state])

  return (
    <form action={formAction} className="w-full overflow-visible">
      <AccountInfo
        label={p.name}
        currentInfo={[customer.first_name, customer.last_name].filter(Boolean).join(" ") || p.notSet}
        isSuccess={successState}
        isError={!!state?.error}
        clearState={() => setSuccessState(false)}
        data-testid="account-name-editor"
      >
        <div className="grid grid-cols-2 gap-x-4">
          <Input
            label={p.firstName}
            name="first_name"
            required
            defaultValue={customer.first_name ?? ""}
            data-testid="first-name-input"
          />
          <Input
            label={p.lastName}
            name="last_name"
            required
            defaultValue={customer.last_name ?? ""}
            data-testid="last-name-input"
          />
        </div>
      </AccountInfo>
    </form>
  )
}

export default ProfileName
