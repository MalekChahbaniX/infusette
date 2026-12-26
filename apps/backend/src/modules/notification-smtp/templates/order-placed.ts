import type { RenderedEmail } from ".";

export type OrderPlacedEmailData = {
  lang: "fr" | "ar";
  display_id: number | string;
  customer_name: string;
  items: { title: string; quantity: number; total: string }[];
  subtotal: string;
  shipping: string;
  total: string;
  shipping_method: string;
  address: string[];
  phone: string;
};

const escape = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const COPY = {
  fr: {
    subject: (id: string) => `Infusette — commande n° ${id} confirmée`,
    hello: (name: string) => `Bonjour ${name},`,
    intro:
      "Merci pour votre commande ! Nous la préparons avec soin. Vous paierez en espèces à la livraison.",
    order: "Commande",
    subtotal: "Sous-total",
    shipping: "Livraison",
    total: "Total à payer à la livraison",
    delivery: "Livraison",
    phone: "Téléphone",
    outro:
      "Le livreur vous appellera avant de passer. Pour toute question, répondez simplement à cet email.",
    signature: "L'équipe Infusette",
  },
  ar: {
    subject: (id: string) => `Infusette — تأكيد الطلب رقم ${id}`,
    hello: (name: string) => `مرحبًا ${name}،`,
    intro: "شكرًا على طلبك! نحضّره بكل عناية. ستدفعين نقدًا عند الاستلام.",
    order: "الطلب",
    subtotal: "المجموع الفرعي",
    shipping: "التوصيل",
    total: "المبلغ المطلوب عند الاستلام",
    delivery: "عنوان التوصيل",
    phone: "الهاتف",
    outro: "سيتصل بك عون التوصيل قبل القدوم. لأي سؤال، يكفي الرد على هذا البريد.",
    signature: "فريق Infusette",
  },
};

/** Email de confirmation de commande (FR ou AR selon la langue du panier). */
export function orderPlaced(raw: Record<string, unknown>): RenderedEmail {
  const data = raw as OrderPlacedEmailData;
  const lang = data.lang === "ar" ? "ar" : "fr";
  const t = COPY[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const align = lang === "ar" ? "right" : "left";
  const end = lang === "ar" ? "left" : "right";
  const id = String(data.display_id);

  const rows = data.items
    .map(
      (item) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #E6E2D6">${escape(item.title)} × ${escape(item.quantity)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #E6E2D6;text-align:${end};white-space:nowrap">${escape(item.total)}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(t.subject(id))}</title></head>
<body style="margin:0;background:#F5F3EB;font-family:Montserrat,Tajawal,Arial,sans-serif;color:#00313B">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F3EB;padding:24px 0">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFCF4;border-radius:16px;overflow:hidden;text-align:${align}" dir="${dir}">
        <tr><td style="background:#00545E;padding:24px 32px;color:#FFFCF4;font-size:22px;font-weight:600;letter-spacing:1px">Infusette</td></tr>
        <tr><td style="padding:32px">
          <p style="margin:0 0 12px;font-size:16px">${escape(t.hello(data.customer_name))}</p>
          <p style="margin:0 0 24px;line-height:1.6">${escape(t.intro)}</p>
          <h2 style="margin:0 0 8px;font-size:16px;color:#00545E">${escape(t.order)} n° ${escape(id)}</h2>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
            ${rows}
            <tr><td style="padding:8px 0">${escape(t.subtotal)}</td><td style="padding:8px 0;text-align:${end}">${escape(data.subtotal)}</td></tr>
            <tr><td style="padding:8px 0">${escape(t.shipping)} (${escape(data.shipping_method)})</td><td style="padding:8px 0;text-align:${end}">${escape(data.shipping)}</td></tr>
            <tr><td style="padding:12px 0;font-weight:700;color:#00545E">${escape(t.total)}</td><td style="padding:12px 0;font-weight:700;color:#00545E;text-align:${end};white-space:nowrap">${escape(data.total)}</td></tr>
          </table>
          <h2 style="margin:24px 0 8px;font-size:16px;color:#00545E">${escape(t.delivery)}</h2>
          <p style="margin:0;line-height:1.6">${data.address.map(escape).join("<br>")}<br>${escape(t.phone)} : ${escape(data.phone)}</p>
          <p style="margin:24px 0 0;line-height:1.6">${escape(t.outro)}</p>
          <p style="margin:16px 0 0;font-weight:600">${escape(t.signature)}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    t.hello(data.customer_name),
    t.intro,
    `${t.order} n° ${id}`,
    ...data.items.map((i) => `- ${i.title} × ${i.quantity} : ${i.total}`),
    `${t.subtotal} : ${data.subtotal}`,
    `${t.shipping} : ${data.shipping}`,
    `${t.total} : ${data.total}`,
    "",
    ...data.address,
    `${t.phone} : ${data.phone}`,
    "",
    t.outro,
    t.signature,
  ].join("\n");

  return { subject: t.subject(id), html, text };
}
