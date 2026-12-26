import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import { Badge, Button, Container, Heading, StatusBadge, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"

import { GOUVERNORAT_NAMES } from "../../lib/gouvernorats"
import { api, DELIVERY_STATUS_LABELS, STATUS_COLORS } from "../lib/delivery"

/**
 * « Livraison Infusette » sur la commande : gouvernorat en clair, téléphone
 * cliquable, note de livraison et montant à encaisser (paiement à la livraison).
 */
const OrderDeliveryWidget = ({ data: order }: DetailWidgetProps<AdminOrder>) => {
  const address = order.shipping_address
  const { data } = useQuery({
    queryKey: ["infusette-deliveries", "order", order.id],
    queryFn: () => api.deliveries({ order_id: order.id, limit: 1 }),
  })
  const delivery = data?.deliveries[0]
  const note = (order.metadata as Record<string, unknown> | null)?.delivery_note
  const isCod = order.payment_collections?.some((pc) =>
    pc.payment_sessions?.some((s) => s.provider_id === "pp_cod_cod") ||
    pc.payments?.some((p) => p.provider_id === "pp_cod_cod")
  )
  const total = new Intl.NumberFormat("fr-TN", {
    style: "currency",
    currency: (order.currency_code ?? "tnd").toUpperCase(),
    minimumFractionDigits: 3,
  }).format(Number(order.total ?? 0))

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Livraison Infusette</Heading>
        {isCod && <Badge color="orange" size="2xsmall">Paiement à la livraison</Badge>}
      </div>
      {delivery && (
        <div className="flex items-center justify-between gap-2 px-6 py-4">
          <div className="flex flex-col gap-1">
            <StatusBadge color={STATUS_COLORS[delivery.status]}>{DELIVERY_STATUS_LABELS[delivery.status]}</StatusBadge>
            <Text size="xsmall" className="text-ui-fg-subtle">
              {[delivery.company?.name, delivery.courier?.name].filter(Boolean).join(" · ") || "Non assignée"}
            </Text>
          </div>
          <Button size="small" variant="secondary" asChild>
            <Link to={`/deliveries/${delivery.id}`}>Gérer</Link>
          </Button>
        </div>
      )}
      <div className="flex flex-col gap-y-2 px-6 py-4">
        <Text size="small">
          <span className="text-ui-fg-subtle">Gouvernorat : </span>
          {GOUVERNORAT_NAMES[address?.province ?? ""]?.fr ?? address?.province ?? "—"}
        </Text>
        <Text size="small">
          <span className="text-ui-fg-subtle">Délégation / ville : </span>
          {address?.city ?? "—"}
        </Text>
        <Text size="small">
          <span className="text-ui-fg-subtle">Téléphone : </span>
          {address?.phone ? <a className="text-ui-fg-interactive" href={`tel:${address.phone.replace(/\s/g, "")}`}>{address.phone}</a> : "—"}
        </Text>
        {typeof note === "string" && note && (
          <Text size="small">
            <span className="text-ui-fg-subtle">Note : </span>
            {note}
          </Text>
        )}
        {isCod && (
          <Text size="small" weight="plus">
            À encaisser par le livreur : {total}
          </Text>
        )}
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "order.details.side",
})

export default OrderDeliveryWidget
