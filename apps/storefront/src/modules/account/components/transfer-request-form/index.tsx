"use client"

import { CheckCircleMiniSolid, XCircleSolid } from "@medusajs/icons"
import { useActionState, useEffect, useState } from "react"

import { createTransferRequest } from "@lib/data/orders"
import { useI18n } from "@lib/i18n/client"
import { accountErrorMessage } from "@modules/account/lib"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import { IconButton, Input } from "@modules/common/components/ui"

/** Rattacher au compte une commande passée en invitée. */
export default function TransferRequestForm() {
  const { t } = useI18n()
  const o = t.account.orders
  const [showSuccess, setShowSuccess] = useState(false)

  const [state, formAction] = useActionState(createTransferRequest, {
    success: false,
    error: null,
    order: null,
  })

  useEffect(() => {
    if (state.success && state.order) setShowSuccess(true)
  }, [state.success, state.order])

  return (
    <div className="flex flex-col gap-y-4 w-full rounded-3xl bg-white p-5">
      <div className="grid sm:grid-cols-2 items-center gap-x-8 gap-y-4 w-full">
        <div className="flex flex-col gap-y-1">
          <h3 className="font-semibold text-canari">{o.transferTitle}</h3>
          <p className="text-sm text-nuit/60">{o.transferText}</p>
        </div>
        <form action={formAction} className="flex flex-col gap-y-2 w-full">
          <Input className="w-full" name="order_id" placeholder={o.transferPlaceholder} dir="ltr" />
          <SubmitButton variant="secondary" size="small" className="w-fit whitespace-nowrap self-end">
            {o.transferSubmit}
          </SubmitButton>
        </form>
      </div>
      {!state.success && state.error && (
        <p className="text-sm text-rose-500">{accountErrorMessage(state.error, t)}</p>
      )}
      {showSuccess && (
        <div className="flex justify-between gap-2 p-4 bg-beige rounded-2xl items-center">
          <div className="flex gap-x-2 items-center text-sm text-nuit">
            <CheckCircleMiniSolid className="w-4 h-4 text-emerald-600 shrink-0" />
            {o.transferDone(state.order?.email ?? "")}
          </div>
          <IconButton className="h-fit" onClick={() => setShowSuccess(false)}>
            <XCircleSolid className="w-4 h-4 text-neutral-500" />
          </IconButton>
        </div>
      )}
    </div>
  )
}
