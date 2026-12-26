import { MedusaError, MedusaService } from "@medusajs/framework/utils";

import {
  DELIVERY_STATUS_LABELS,
  DELIVERY_TRANSITIONS,
  type DeliveryHistoryEntry,
  type DeliveryStatus,
} from "./constants";
import Courier from "./models/courier";
import Delivery from "./models/delivery";
import DeliveryCompany from "./models/delivery-company";

type History = { entries: DeliveryHistoryEntry[] };

const historyOf = (value: unknown): DeliveryHistoryEntry[] =>
  ((value as History | null)?.entries ?? []).slice();

class DeliveryModuleService extends MedusaService({ DeliveryCompany, Courier, Delivery }) {
  /**
   * Change le statut d'une livraison en vérifiant que le passage est permis,
   * et l'ajoute à l'historique. « Livrée » note l'encaissement du livreur.
   */
  async changeDeliveryStatus(
    id: string,
    status: DeliveryStatus,
    options: { note?: string | null; by?: string | null } = {}
  ) {
    const delivery = await this.retrieveDelivery(id);
    const current = delivery.status as DeliveryStatus;

    if (current === status) {
      return delivery;
    }
    if (!DELIVERY_TRANSITIONS[current].includes(status)) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `Impossible de passer de « ${DELIVERY_STATUS_LABELS[current]} » à « ${DELIVERY_STATUS_LABELS[status]} ».`
      );
    }

    const now = new Date();
    const entries = historyOf(delivery.history);
    entries.push({ status, at: now.toISOString(), note: options.note ?? null, by: options.by ?? null });

    return this.updateDeliveries({
      id,
      status,
      history: { entries },
      attempts: status === "shipped" ? delivery.attempts + 1 : delivery.attempts,
      cod_collected_at:
        status === "delivered" && Number(delivery.cod_amount) > 0 ? now : delivery.cod_collected_at,
    });
  }

  /** Ajoute une note à l'historique sans changer le statut. */
  async addDeliveryNote(id: string, note: string, by?: string | null) {
    const delivery = await this.retrieveDelivery(id);
    const entries = historyOf(delivery.history);
    entries.push({
      status: delivery.status as DeliveryStatus,
      at: new Date().toISOString(),
      note,
      by: by ?? null,
    });
    return this.updateDeliveries({ id, history: { entries } });
  }

  /** Marque l'argent encaissé comme reversé à Infusette (rapprochement). */
  async markCodRemitted(ids: string[], reference?: string | null) {
    const deliveries = await this.listDeliveries({ id: ids });
    const invalid = deliveries.filter((d) => !d.cod_collected_at || d.cod_remitted_at);
    if (invalid.length) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `Commandes non encaissées ou déjà reversées : ${invalid.map((d) => `n° ${d.order_display_id}`).join(", ")}`
      );
    }
    const now = new Date();
    return this.updateDeliveries(
      deliveries.map((d) => ({ id: d.id, cod_remitted_at: now, cod_remittance_ref: reference ?? null }))
    );
  }
}

export default DeliveryModuleService;
