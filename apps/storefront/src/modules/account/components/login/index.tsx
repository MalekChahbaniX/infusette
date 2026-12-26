"use client"

import { login } from "@lib/data/customer"
import { useI18n } from "@lib/i18n/client"
import { accountErrorMessage } from "@modules/account/lib"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState, useState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Login = ({ setCurrentView }: Props) => {
  const { t } = useI18n()
  const l = t.account.login
  // React vide le formulaire après envoi : on garde la saisie (sauf le mot de passe).
  const [values, setValues] = useState<Record<string, string>>({})
  const keepValues = (e: React.FormEvent<HTMLFormElement>) =>
    setValues(
      Object.fromEntries(new FormData(e.currentTarget)) as Record<
        string,
        string
      >
    )
  const [message, formAction] = useActionState(login, null)

  return (
    <div className="w-full flex flex-col items-center" data-testid="login-page">
      <h1 className="text-2xl font-semibold text-canari mb-2">{l.title}</h1>
      <p className="text-center text-nuit/70 mb-8">{l.text}</p>
      {message?.state === "verification_required" && (
        <div
          className="w-full mb-6 text-center text-sm text-nuit bg-beige rounded-2xl p-4"
          data-testid="login-verification-message"
        >
          {l.verificationSent(message.email)}
        </div>
      )}
      <form className="w-full" action={formAction} onSubmit={keepValues}>
        <div className="flex flex-col w-full gap-y-2">
          <Input
            label={l.email}
            name="email"
            defaultValue={values.email}
            type="email"
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label={l.password}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={
            message?.state === "error"
              ? accountErrorMessage(message.error, t)
              : null
          }
          data-testid="login-error-message"
        />
        <SubmitButton data-testid="sign-in-button" className="w-full mt-6">
          {l.submit}
        </SubmitButton>
      </form>
      <p className="text-center text-sm text-nuit/70 mt-6">
        {l.noAccount}{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="font-semibold text-canari underline"
          data-testid="register-button"
        >
          {l.createAccount}
        </button>
      </p>
    </div>
  )
}

export default Login
