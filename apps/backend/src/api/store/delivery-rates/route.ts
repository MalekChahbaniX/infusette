import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

type Rate = { carrier: string; code: string | null; price: number };
type Zone = { name: string; gouvernorats: string[]; rates: Rate[] };

/**
 * GET /store/delivery-rates — tarifs de livraison par zone et par transporteur,
 * lus dans la configuration Medusa (Réglages > Emplacements et livraison).
 * Sert la page « Livraison » de la boutique : elle reste juste si les prix
 * changent dans le dashboard.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);

  const { data: sets } = await query.graph({
    entity: "fulfillment_set",
    fields: [
      "service_zones.name",
      "service_zones.geo_zones.province_code",
      "service_zones.shipping_options.name",
      "service_zones.shipping_options.type.code",
      "service_zones.shipping_options.prices.amount",
      "service_zones.shipping_options.prices.currency_code",
      "service_zones.shipping_options.rules.attribute",
      "service_zones.shipping_options.rules.value",
    ],
    filters: { name: "Livraison Tunisie" },
  });

  const zones: Zone[] = (sets[0]?.service_zones ?? []).flatMap((zone) => {
    if (!zone) return [];
    // Types générés incomplets (prix, valeurs JSON des règles) : lecture souple.
    type LooseOption = {
      name: string;
      type?: { code?: string | null } | null;
      prices?: ({ amount?: unknown; currency_code?: string } | null)[];
      rules?: ({ attribute?: string; value?: unknown } | null)[];
    };
    const rates = ((zone.shipping_options ?? []) as unknown as (LooseOption | null)[]).flatMap((option) => {
      if (!option) return [];
      const rule = (attribute: string) =>
        String(option.rules?.find((r) => r?.attribute === attribute)?.value ?? "");
      const price = option.prices?.find((p) => p?.currency_code === "tnd")?.amount;
      if (rule("is_return") === "true" || rule("enabled_in_store") !== "true" || price == null) {
        return [];
      }
      return [{ carrier: option.name, code: option.type?.code ?? null, price: Number(price) }];
    });
    return [
      {
        name: zone.name,
        gouvernorats: (zone.geo_zones ?? [])
          .map((g) => g?.province_code)
          .filter((code): code is string => !!code),
        rates: rates.sort((a, b) => a.price - b.price),
      },
    ];
  });

  res.setHeader("Cache-Control", "public, max-age=300");
  res.json({ currency_code: "tnd", zones });
}
