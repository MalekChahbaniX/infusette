import { Metadata } from "next"
import { Suspense } from "react"

import { getI18n } from "@lib/i18n/server"
import VerifyAccount from "@modules/account/components/verify-account"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.account.verify.metaTitle, robots: { index: false } }
}

export default async function VerifyAccountPage() {
  const { t } = await getI18n()
  return (
    <div className="w-full flex justify-center px-8 py-12">
      <Suspense
        fallback={
          <p className="text-base-regular text-ui-fg-base">
            {t.account.verify.verifying}
          </p>
        }
      >
        <VerifyAccount />
      </Suspense>
    </div>
  )
}
