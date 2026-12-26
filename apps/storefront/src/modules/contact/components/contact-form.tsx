"use client"

import { useActionState, useEffect, useRef, useState } from "react"

import { sendContactMessage, type ContactState } from "@lib/data/contact"
import { useI18n } from "@lib/i18n/client"
import Field, { fieldClass } from "@modules/checkout/components/field"
import { SubmitButton } from "@modules/checkout/components/submit-button"

const SUBJECTS = ["order", "delivery", "product", "partnership", "other"] as const

/** Formulaire de contact (envoyé par email à l'équipe). */
export default function ContactForm() {
  const { t, lang } = useI18n()
  const c = t.pages.contact
  const formRef = useRef<HTMLFormElement>(null)
  // React vide le formulaire après l'envoi : on garde la saisie en cas d'erreur.
  const [values, setValues] = useState<Record<string, string>>({})
  const [state, formAction] = useActionState<ContactState, FormData>(sendContactMessage, {
    status: "idle",
  })

  useEffect(() => {
    if (state.status === "sent") {
      formRef.current?.reset()
    }
  }, [state])

  const error =
    state.status === "invalid"
      ? c.errorInvalid
      : state.status === "too_many"
        ? c.errorTooMany
        : state.status === "error"
          ? c.errorGeneric
          : null
  const kept = state.status === "sent" ? {} : values

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={(e) => setValues(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>)}
      className="flex flex-col gap-4"
      data-testid="contact-form"
    >
      <input type="hidden" name="lang" value={lang} />
      {/* Champ piège invisible pour les robots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid grid-cols-1 small:grid-cols-2 gap-4">
        <Field label={c.name} name="name" required minLength={2} autoComplete="name" defaultValue={kept.name} />
        <Field label={c.emailField} name="email" type="email" required autoComplete="email" defaultValue={kept.email} />
        <Field label={c.phoneField} name="phone" type="tel" dir="ltr" autoComplete="tel" defaultValue={kept.phone} />
        <Field label={c.order} name="order" dir="ltr" defaultValue={kept.order} />
      </div>
      <Field label={c.subject} name="subject">
        <select id="field-subject" name="subject" className={fieldClass} defaultValue={kept.subject ?? "order"} key={kept.subject ?? "s"}>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {c.subjects[s]}
            </option>
          ))}
        </select>
      </Field>
      <Field label={c.message} name="message" required>
        <textarea
          id="field-message"
          name="message"
          required
          minLength={10}
          rows={6}
          defaultValue={kept.message}
          className={`${fieldClass} h-auto py-3`}
        />
      </Field>
      {error && (
        <p className="text-sm text-red-700" role="alert" data-testid="contact-error">
          {error}
        </p>
      )}
      {state.status === "sent" && (
        <p className="rounded-2xl bg-sauge/40 p-4 text-sm text-nuit" role="status" data-testid="contact-sent">
          {c.sent}
        </p>
      )}
      <SubmitButton className="self-start" data-testid="contact-submit">
        {c.send}
      </SubmitButton>
    </form>
  )
}
