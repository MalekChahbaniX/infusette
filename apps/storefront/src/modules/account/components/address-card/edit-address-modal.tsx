"use client"

import { PencilSquare as Edit, Trash } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import React, { useActionState, useEffect, useState } from "react"

import { deleteCustomerAddress, updateCustomerAddress } from "@lib/data/customer"
import { gouvernoratName } from "@lib/gouvernorats"
import useToggleState from "@lib/hooks/use-toggle-state"
import { useI18n } from "@lib/i18n/client"
import { accountErrorMessage } from "@modules/account/lib"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Modal from "@modules/common/components/modal"
import { Button, Heading } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"

import AddressFields from "./address-fields"

const EditAddress = ({ address }: { address: HttpTypes.StoreCustomerAddress }) => {
  const { t, lang } = useI18n()
  const a = t.account.addresses
  const [removing, setRemoving] = useState(false)
  const { state, open, close } = useToggleState(false)

  const [formState, formAction] = useActionState(updateCustomerAddress, {
    success: false,
    error: null,
  } as { success: boolean; error: string | null })

  useEffect(() => {
    if (formState.success) close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formState])

  const removeAddress = async () => {
    setRemoving(true)
    await deleteCustomerAddress(address.id)
    setRemoving(false)
  }

  return (
    <>
      <div
        className="rounded-3xl bg-white p-5 min-h-[200px] h-full w-full flex flex-col justify-between"
        data-testid="address-container"
      >
        <div className="flex flex-col text-sm text-nuit/80 leading-relaxed">
          <p className="text-base font-semibold text-canari" data-testid="address-name">
            {address.first_name} {address.last_name}
          </p>
          <span data-testid="address-address" dir="auto">
            {address.address_1}
            {address.address_2 && `, ${address.address_2}`}
          </span>
          <span data-testid="address-postal-city" dir="auto">
            {[address.city, gouvernoratName(address.province, lang)].filter(Boolean).join(", ")}
            {address.postal_code && ` ${address.postal_code}`}
          </span>
          {address.phone && <span dir="ltr" className="self-start">{address.phone}</span>}
        </div>
        <div className="mt-4 flex items-center gap-x-4 text-sm">
          <button className="flex items-center gap-x-1 text-canari" onClick={open} data-testid="address-edit-button">
            <Edit />
            {a.edit}
          </button>
          <button
            className="flex items-center gap-x-1 text-nuit/60 hover:text-red-700"
            onClick={removeAddress}
            data-testid="address-delete-button"
          >
            {removing ? <Spinner /> : <Trash />}
            {a.remove}
          </button>
        </div>
      </div>

      <Modal isOpen={state} close={close} data-testid="edit-address-modal">
        <Modal.Title>
          <Heading className="mb-2">{a.editTitle}</Heading>
        </Modal.Title>
        <form action={formAction}>
          <input type="hidden" name="addressId" value={address.id} />
          <Modal.Body>
            <AddressFields address={address} />
            {formState.error && (
              <div className="text-rose-500 text-small-regular py-2">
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

export default EditAddress
