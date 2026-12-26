import { formatTnd, type Delivery } from "./delivery"

const esc = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

const slip = (d: Delivery) => `
<section class="slip">
  <header>
    <div><strong class="brand">Infusette</strong><br/><small>Infusions naturelles tunisiennes</small></div>
    <div class="right"><div class="num">Commande n° ${esc(d.order_display_id)}</div>
      <small>${esc(new Date(d.created_at).toLocaleDateString("fr-FR"))}</small>
      ${d.tracking_number ? `<div>Suivi : <strong>${esc(d.tracking_number)}</strong></div>` : ""}</div>
  </header>
  <div class="grid">
    <div class="box">
      <h3>Destinataire</h3>
      <p class="big">${esc(d.customer_name)}</p>
      <p class="big">${esc(d.phone ?? "")}</p>
      <p>${esc(d.address ?? "")}</p>
      <p>${esc([d.postal_code, d.city].filter(Boolean).join(" "))}</p>
      <p><strong>${esc(d.gouvernorat ?? "")}</strong></p>
      ${d.delivery_note ? `<p class="note">Note : ${esc(d.delivery_note)}</p>` : ""}
    </div>
    <div class="box">
      <h3>Transport</h3>
      <p>${esc(d.company?.name ?? d.shipping_method ?? "—")}</p>
      <p>Livreur : ${esc(d.courier ? `${d.courier.name} (${d.courier.phone})` : "—")}</p>
      <h3>Contenu</h3>
      <p class="pre">${esc(d.items_summary ?? "")}</p>
    </div>
  </div>
  <div class="cod ${Number(d.cod_amount) > 0 ? "" : "paid"}">
    ${Number(d.cod_amount) > 0
      ? `À ENCAISSER À LA LIVRAISON : <strong>${esc(formatTnd(d.cod_amount))}</strong>`
      : "DÉJÀ PAYÉE — rien à encaisser"}
  </div>
  <footer>Signature de la cliente : ______________________ &nbsp; Date : ____ / ____ / ________</footer>
</section>`

/** Ouvre une fenêtre avec les bordereaux (un par page A5) et lance l'impression. */
export function printSlips(deliveries: Delivery[]) {
  const win = window.open("", "_blank", "width=900,height=1000")
  if (!win) {
    alert("Autorisez les fenêtres pop-up pour imprimer les bordereaux.")
    return
  }
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"/>
<title>Bordereaux Infusette</title>
<style>
  @page { size: A5; margin: 10mm; }
  body { font-family: Arial, sans-serif; color: #1d2b2d; margin: 0; }
  .slip { page-break-after: always; border: 2px solid #00545E; border-radius: 8px; padding: 14px; margin: 0 0 12px; }
  .slip:last-child { page-break-after: auto; }
  header { display: flex; justify-content: space-between; border-bottom: 1px solid #ccc; padding-bottom: 8px; }
  .brand { color: #00545E; font-size: 22px; }
  .right { text-align: right; } .num { font-size: 18px; font-weight: bold; }
  .grid { display: grid; grid-template-columns: 1.3fr 1fr; gap: 10px; margin: 10px 0; }
  .box { border: 1px solid #ddd; border-radius: 6px; padding: 8px 10px; }
  h3 { margin: 4px 0; font-size: 11px; text-transform: uppercase; color: #00545E; letter-spacing: .05em; }
  p { margin: 2px 0; font-size: 13px; } .big { font-size: 16px; font-weight: bold; }
  .pre { white-space: pre-line; } .note { font-style: italic; }
  .cod { background: #00545E; color: #fff; text-align: center; padding: 10px; border-radius: 6px; font-size: 16px; }
  .cod.paid { background: #eee; color: #333; }
  footer { margin-top: 14px; font-size: 12px; }
</style></head><body>${deliveries.map(slip).join("")}
<script>window.onload = () => { window.print(); }</script></body></html>`)
  win.document.close()
}
