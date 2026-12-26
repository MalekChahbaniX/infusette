import { model } from "@medusajs/framework/utils";

import Courier from "./courier";
import Delivery from "./delivery";

/** Société de livraison (Aramex, First Delivery…). */
const DeliveryCompany = model.define("delivery_company", {
  id: model.id({ prefix: "dco" }).primaryKey(),
  name: model.text().searchable(),
  /** Doit apparaître dans le nom de l'option de livraison (ex. « Aramex — Grand Tunis »). */
  code: model.text().unique(),
  contact_name: model.text().nullable(),
  phone: model.text().nullable(),
  email: model.text().nullable(),
  /** Lien de suivi, `{tracking}` est remplacé par le numéro de suivi. */
  tracking_url: model.text().nullable(),
  is_active: model.boolean().default(true),
  notes: model.text().nullable(),
  couriers: model.hasMany(() => Courier, { mappedBy: "company" }),
  deliveries: model.hasMany(() => Delivery, { mappedBy: "company" }),
});

export default DeliveryCompany;
