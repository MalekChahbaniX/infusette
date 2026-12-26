import type { RenderedEmail } from ".";

const escape = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const SUBJECTS: Record<string, string> = {
  order: "Commande",
  delivery: "Livraison",
  product: "Produits",
  partnership: "Partenariat",
  other: "Autre",
};

/** Message du formulaire de contact, reçu par l'équipe (en français). */
export function contactMessage(data: Record<string, unknown>): RenderedEmail {
  const subject = SUBJECTS[String(data.subject)] ?? "Autre";
  const rows: [string, unknown][] = [
    ["Nom", data.name],
    ["Email", data.email],
    ["Téléphone", data.phone || "—"],
    ["Commande", data.order || "—"],
    ["Sujet", subject],
    ["Langue du site", data.lang === "ar" ? "Arabe" : "Français"],
  ];
  const html = `<!doctype html><html lang="fr"><body style="font-family:Arial,sans-serif;color:#1d2b2d">
<h2 style="color:#00545E">Nouveau message — ${escape(subject)}</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#667"><b>${k}</b></td><td>${escape(v)}</td></tr>`)
    .join("")}</table>
<p style="white-space:pre-wrap;border-left:3px solid #00545E;padding-left:12px">${escape(data.message)}</p>
<p style="color:#889;font-size:12px">Répondez directement à ${escape(data.email)}.</p>
</body></html>`;
  const text = `${rows.map(([k, v]) => `${k} : ${v}`).join("\n")}\n\n${String(data.message ?? "")}`;
  return { subject: `[Contact Infusette] ${subject} — ${String(data.name ?? "")}`, html, text };
}
