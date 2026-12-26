"use client"

import { Plus } from "@medusajs/icons"
import { useActionState, useEffect } from "react"

import { addCustomerAddress } from "@lib/data/customer"
import useToggleState from "@lib/hooks/use-toggle-state"
import { useI18n } from "@lib/i18n/client"
import { accountErrorMessage } from "@modules/account/lib"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Modal from "@modules/common/components/modal"
import { Button, Heading } from "@modules/common/components/ui"

import AddressFields from "./address-fields"

const AddAddress = () => {
  const { t } = useI18n()
  const a = t.account.addresses
  const { state, open, close } = useToggleState(false)

  const [formState, formAction] = useActionState(addCustomerAddress, {
    success: false,
    error: null,
  } as { success: boolean; error: string | null })

  useEffect(() => {
    if (formState.success) close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formState])

  return (
    <>
      <button
        className="rounded-3xl border-2 border-dashed border-canari/30 p-5 min-h-[96px] lg:min-h-[200px] h-full w-full flex flex-col items-center justify-center gap-2 text-canari hover:border-canari"
        onClick={open}
        data-testid="add-address-button"
      >
        <Plus />
        <span className="font-semibold">{a.add}</span>
      </button>

      <Modal isOpen={state} close={close} data-testid="add-address-modal">
        <Modal.Title>
          <Heading className="mb-2">{a.addTitle}</Heading>
        </Modal.Title>
        <form action={formAction}>
          <Modal.Body>
            <AddressFields />
            {formState.error && (
              <div className="text-rose-500 text-small-regular py-2" data-testid="address-error">
                {accountErrorMessage(formState.error, t)}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <div className="flex gap-3 mt-6">
              <Button type="reset" variant="secondary" onClick={close} className="h-10" data-testid="cancel-button">
                {a.cancel}
              </Button>
              <SubmitButton data-testid="save-button">{a.save}</SubmitButton>
            </div>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  )
}

export default AddAddress
