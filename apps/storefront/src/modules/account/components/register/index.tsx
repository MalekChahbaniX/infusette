"use client"

import { signup } from "@lib/data/customer"
import { useI18n } from "@lib/i18n/client"
import { accountErrorMessage } from "@modules/account/lib"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useActionState, useState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const { t } = useI18n()
  const r = t.account.register
  // React vide le formulaire après envoi : on garde la saisie (sauf le mot de passe).
  const [values, setValues] = useState<Record<string, string>>({})
  const keepValues = (e: React.FormEvent<HTMLFormElement>) =>
    setValues(
      Object.fromEntries(new FormData(e.currentTarget)) as Record<
        string,
        string
      >
    )
  const [message, formAction] = useActionState(signup, null)

  return (
    <div
      className="w-full flex flex-col items-center"
      data-testid="register-page"
    >
      <h1 className="text-2xl font-semibold text-canari mb-2">{r.title}</h1>
      <p className="text-center text-nuit/70 mb-6">{r.text}</p>
      {message?.state === "verification_required" && (
        <div
          className="w-full mb-4 text-center text-sm text-nuit bg-beige rounded-2xl p-4"
          data-testid="register-verification-message"
        >
          {r.verificationSent(message.email)}
        </div>
      )}
      <form
        className="w-full flex flex-col"
        action={formAction}
        onSubmit={keepValues}
      >
        <div className="flex flex-col w-full gap-y-2">
          <div className="grid grid-cols-2 gap-x-2">
            <Input
              label={r.firstName}
              name="first_name"
              defaultValue={values.first_name}
              required
              autoComplete="given-name"
              data-testid="first-name-input"
            />
            <Input
              label={r.lastName}
              name="last_name"
              defaultValue={values.last_name}
              required
              autoComplete="family-name"
              data-testid="last-name-input"
            />
          </div>
          <Input
            label={t.account.login.email}
            name="email"
            defaultValue={values.email}
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <div>
            <Input
              label={r.phone}
              name="phone"
              defaultValue={values.phone}
              type="tel"
              autoComplete="tel"
              dir="ltr"
              data-testid="phone-input"
            />
            <p className="mt-1 text-xs text-nuit/60">{r.phoneHint}</p>
          </div>
          <div>
            <Input
              label={t.account.login.password}
              name="password"
              required
              minLength={8}
              type="password"
              autoComplete="new-password"
              data-testid="password-input"
            />
            <p className="mt-1 text-xs text-nuit/60">{r.passwordHint}</p>
          </div>
        </div>
        <ErrorMessage
          error={
            message?.state === "error"
              ? accountErrorMessage(message.error, t)
              : null
          }
          data-testid="register-error"
        />
        <p className="text-center text-xs text-nuit/60 mt-6">
          {r.consentBefore}
          <LocalizedClientLink href="/terms" className="underline">
            {r.terms}
          </LocalizedClientLink>
          {r.consentMiddle}
          <LocalizedClientLink href="/privacy" className="underline">
            {r.privacy}
          </LocalizedClientLink>
          .
        </p>
        <SubmitButton className="w-full mt-6" data-testid="register-button">
          {r.submit}
        </SubmitButton>
      </form>
      <p className="text-center text-sm text-nuit/70 mt-6">
        {r.hasAccount}{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="font-semibold text-canari underline"
        >
          {r.signIn}
        </button>
      </p>
    </div>
  )
}

export default Register
