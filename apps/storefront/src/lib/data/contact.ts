"use server"

import { sdk } from "@lib/config"

export type ContactState = { status: "idle" | "sent" | "invalid" | "too_many" | "error" }

/** Envoie le formulaire de contact au backend (POST /store/contact). */
export async function sendContactMessage(
  _state: ContactState,
  formData: FormData
): Promise<ContactState> {
  const field = (name: string) => String(formData.get(name) ?? "").trim()
  const body = {
    name: field("name"),
    email: field("email"),
    phone: field("phone"),
    order: field("order"),
    subject: field("subject") || "other",
    message: field("message"),
    lang: field("lang") === "ar" ? "ar" : "fr",
    website: field("website"),
  }

  if (body.name.length < 2 || !body.email.includes("@") || body.message.length < 10) {
    return { status: "invalid" }
  }

  try {
    await sdk.client.fetch("/store/contact", { method: "POST", body })
    return { status: "sent" }
  } catch (error) {
    const status = (error as { status?: number }).status
    if (status === 429) return { status: "too_many" }
    if (status === 400) return { status: "invalid" }
    return { status: "error" }
  }
}
