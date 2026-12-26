import { model } from "@medusajs/framework/utils";

import Delivery from "./delivery";
import DeliveryCompany from "./delivery-company";

/** Livreur (interne ou rattaché à une société de livraison). */
const Courier = model.define("courier", {
  id: model.id({ prefix: "cour" }).primaryKey(),
  name: model.text().searchable(),
  phone: model.text(),
  /** Codes des gouvernorats couverts (tn-11…), vide = tous. */
  gouvernorats: model.array().nullable(),
  is_active: model.boolean().default(true),
  notes: model.text().nullable(),
  company: model.belongsTo(() => DeliveryCompany, { mappedBy: "couriers" }).nullable(),
  deliveries: model.hasMany(() => Delivery, { mappedBy: "courier" }),
});

export default Courier;
