import { model } from "@medusajs/framework/utils";

import { DELIVERY_STATUSES } from "../constants";
import Courier from "./courier";
import DeliveryCompany from "./delivery-company";

/**
 * Livraison d'une commande. Les coordonnées sont copiées depuis la commande
 * pour que le bordereau reste exact même si la commande est modifiée.
 */
const Delivery = model.define("delivery", {
  id: model.id({ prefix: "dlv" }).primaryKey(),
  order_id: model.text().unique(),
  order_display_id: model.number(),
  status: model.enum([...DELIVERY_STATUSES]).default("pending"),
  customer_name: model.text().searchable(),
  phone: model.text().nullable(),
  gouvernorat: model.text().nullable(),
  city: model.text().nullable(),
  address: model.text().nullable(),
  postal_code: model.text().nullable(),
  delivery_note: model.text().nullable(),
  shipping_method: model.text().nullable(),
  items_summary: model.text().nullable(),
  /** Montant à encaisser par le livreur (0 si déjà payé en ligne). */
  cod_amount: model.bigNumber().default(0),
  currency_code: model.text().default("tnd"),
  tracking_number: model.text().nullable(),
  attempts: model.number().default(0),
  /** Le livreur a encaissé l'argent auprès de la cliente. */
  cod_collected_at: model.dateTime().nullable(),
  /** Le livreur / la société a reversé l'argent à Infusette. */
  cod_remitted_at: model.dateTime().nullable(),
  cod_remittance_ref: model.text().nullable(),
  fulfillment_id: model.text().nullable(),
  history: model.json().default({ entries: [] }),
  notes: model.text().nullable(),
  company: model.belongsTo(() => DeliveryCompany, { mappedBy: "deliveries" }).nullable(),
  courier: model.belongsTo(() => Courier, { mappedBy: "deliveries" }).nullable(),
});

export default Delivery;
