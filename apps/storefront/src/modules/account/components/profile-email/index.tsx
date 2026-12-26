"use client"

import { useI18n } from "@lib/i18n/client"
import { HttpTypes } from "@medusajs/types"

import AccountInfo from "../account-info"

/** L'email sert d'identifiant de connexion : affiché, non modifiable ici. */
const ProfileEmail = ({ customer }: { customer: HttpTypes.StoreCustomer }) => {
  const { t } = useI18n()

  return (
    <AccountInfo
      label={t.account.profile.email}
      currentInfo={customer.email}
      readOnly
      hint={t.account.profile.emailFixed}
      clearState={() => {}}
      data-testid="account-email-editor"
    />
  )
}

export default ProfileEmail
