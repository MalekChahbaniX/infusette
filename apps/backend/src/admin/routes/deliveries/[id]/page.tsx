import {
  Button,
  Container,
  Heading,
  Input,
  Label,
  Select,
  StatusBadge,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"

import {
  api,
  DELIVERY_STATUS_LABELS,
  DELIVERY_TRANSITIONS,
  errorMessage,
  formatDate,
  formatTnd,
  STATUS_ACTIONS,
  STATUS_COLORS,
  type Delivery,
  type DeliveryStatus,
} from "../../../lib/delivery"
import { printSlips } from "../../../lib/slip"

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[140px_1fr] gap-2 py-1">
    <Text size="small" className="text-ui-fg-subtle">{label}</Text>
    <Text size="small">{children}</Text>
  </div>
)

/** Fiche d'une livraison : assignation, statut, historique, bordereau. */
const DeliveryDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ["infusette-delivery", id],
    queryFn: () => api.delivery(id!),
    enabled: !!id,
  })
  const { data: companies } = useQuery({ queryKey: ["infusette-companies"], queryFn: api.companies })
  const { data: couriers } = useQuery({ queryKey: ["infusette-couriers"], queryFn: api.couriers })

  const delivery = data?.delivery
  const [tracking, setTracking] = useState("")
  const [notes, setNotes] = useState("")
  const [statusNote, setStatusNote] = useState("")

  useEffect(() => {
    setTracking(delivery?.tracking_number ?? "")
    setNotes(delivery?.notes ?? "")
  }, [delivery?.id, delivery?.tracking_number, delivery?.notes])

  const onSaved = (result: { delivery: Delivery }) => {
    queryClient.setQueryData(["infusette-delivery", id], result)
    queryClient.invalidateQueries({ queryKey: ["infusette-deliveries"] })
  }

  const update = useMutation({
    mutationFn: (body: Record<string, unknown>) => api.updateDelivery(id!, body),
    onSuccess: (result) => {
      onSaved(result)
      toast.success("Livraison mise à jour")
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const changeStatus = useMutation({
    mutationFn: (status: DeliveryStatus) => api.setStatus(id!, status, statusNote),
    onSuccess: (result) => {
      onSaved(result)
      setStatusNote("")
      toast.success(`Statut : ${DELIVERY_STATUS_LABELS[result.delivery.status]}`)
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  if (isLoading || !delivery) {
    return <Container className="px-6 py-4"><Text>Chargement…</Text></Container>
  }

  const locked = ["delivered", "returned", "cancelled"].includes(delivery.status)
  const nextStatuses = DELIVERY_TRANSITIONS[delivery.status]
  const activeCouriers = (couriers?.couriers ?? []).filter(
    (c) => c.is_active || c.id === delivery.courier?.id
  )
  const trackingLink =
    delivery.tracking_number && delivery.company?.tracking_url
      ? delivery.company.tracking_url.replace("{tracking}", encodeURIComponent(delivery.tracking_number))
      : null
  const history = [...(delivery.history?.entries ?? [])].reverse()

  return (
    <div className="flex flex-col gap-y-3">
      <Container className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-3">
          <Heading level="h1">Livraison — commande n° {delivery.order_display_id}</Heading>
          <StatusBadge color={STATUS_COLORS[delivery.status]}>
            {DELIVERY_STATUS_LABELS[delivery.status]}
          </StatusBadge>
        </div>
        <div className="flex gap-2">
          <Button size="small" variant="secondary" asChild>
            <Link to={`/orders/${delivery.order_id}`}>Voir la commande</Link>
          </Button>
          <Button size="small" variant="secondary" onClick={() => printSlips([delivery])}>
            Imprimer le bordereau
          </Button>
        </div>
      </Container>

      <div className="grid gap-3 xl:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-y-3">
          <Container className="divide-y p-0">
            <div className="px-6 py-4"><Heading level="h2">Destinataire</Heading></div>
            <div className="px-6 py-3">
              <Row label="Cliente">{delivery.customer_name}</Row>
              <Row label="Téléphone">
                {delivery.phone ? (
                  <a className="text-ui-fg-interactive" href={`tel:${delivery.phone.replace(/\s/g, "")}`}>
                    {delivery.phone}
                  </a>
                ) : "—"}
              </Row>
              <Row label="Adresse">{delivery.address ?? "—"}</Row>
              <Row label="Ville">{[delivery.postal_code, delivery.city].filter(Boolean).join(" ") || "—"}</Row>
              <Row label="Gouvernorat">{delivery.gouvernorat ?? "—"}</Row>
              {delivery.delivery_note && <Row label="Note cliente">{delivery.delivery_note}</Row>}
              <Row label="Contenu"><span className="whitespace-pre-line">{delivery.items_summary}</span></Row>
              <Row label="Mode choisi">{delivery.shipping_method ?? "—"}</Row>
            </div>
          </Container>

          <Container className="divide-y p-0">
            <div className="px-6 py-4"><Heading level="h2">Assignation</Heading></div>
            <div className="grid gap-4 px-6 py-4 md:grid-cols-2">
              <div className="flex flex-col gap-y-1">
                <Label size="small">Société de livraison</Label>
                <Select
                  size="small"
                  disabled={locked || update.isPending}
                  value={delivery.company?.id ?? "none"}
                  onValueChange={(v) => update.mutate({ company_id: v === "none" ? null : v })}
                >
                  <Select.Trigger><Select.Value /></Select.Trigger>
                  <Select.Content>
                    <Select.Item value="none">Aucune (livraison interne)</Select.Item>
                    {companies?.companies
                      .filter((c) => c.is_active || c.id === delivery.company?.id)
                      .map((c) => <Select.Item key={c.id} value={c.id}>{c.name}</Select.Item>)}
                  </Select.Content>
                </Select>
              </div>
              <div className="flex flex-col gap-y-1">
                <Label size="small">Livreur</Label>
                <Select
                  size="small"
                  disabled={locked || update.isPending}
                  value={delivery.courier?.id ?? "none"}
                  onValueChange={(v) => update.mutate({ courier_id: v === "none" ? null : v })}
                >
                  <Select.Trigger><Select.Value /></Select.Trigger>
                  <Select.Content>
                    <Select.Item value="none">Non assigné</Select.Item>
                    {activeCouriers.map((c) => (
                      <Select.Item key={c.id} value={c.id}>
                        {c.name}{c.company ? ` — ${c.company.name}` : ""}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select>
              </div>
              <div className="flex flex-col gap-y-1">
                <Label size="small">N° de suivi</Label>
                <div className="flex gap-2">
                  <Input size="small" value={tracking} onChange={(e) => setTracking(e.target.value)} />
                  <Button
                    size="small"
                    variant="secondary"
                    disabled={tracking === (delivery.tracking_number ?? "") || update.isPending}
                    onClick={() => update.mutate({ tracking_number: tracking })}
                  >
                    OK
                  </Button>
                </div>
                {trackingLink && (
                  <a className="text-ui-fg-interactive text-xs" href={trackingLink} target="_blank" rel="noreferrer">
                    Suivre le colis
                  </a>
                )}
              </div>
              <div className="flex flex-col gap-y-1">
                <Label size="small">Notes internes</Label>
                <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
                <Button
                  size="small"
                  variant="secondary"
                  className="self-start"
                  disabled={notes === (delivery.notes ?? "") || update.isPending}
                  onClick={() => update.mutate({ notes })}
                >
                  Enregistrer la note
                </Button>
              </div>
            </div>
          </Container>
        </div>

        <div className="flex flex-col gap-y-3">
          <Container className="divide-y p-0">
            <div className="px-6 py-4"><Heading level="h2">Paiement à la livraison</Heading></div>
            <div className="px-6 py-3">
              <Row label="À encaisser">
                <strong>{Number(delivery.cod_amount) > 0 ? formatTnd(delivery.cod_amount) : "Rien (déjà payée)"}</strong>
              </Row>
              <Row label="Encaissé le">{formatDate(delivery.cod_collected_at)}</Row>
              <Row label="Reversé le">
                {formatDate(delivery.cod_remitted_at)}
                {delivery.cod_remittance_ref ? ` (${delivery.cod_remittance_ref})` : ""}
              </Row>
              <Row label="Tentatives">{delivery.attempts}</Row>
            </div>
          </Container>

          <Container className="divide-y p-0">
            <div className="px-6 py-4"><Heading level="h2">Changer le statut</Heading></div>
            <div className="flex flex-col gap-y-3 px-6 py-4">
              {nextStatuses.length ? (
                <>
                  <Textarea
                    rows={2}
                    placeholder="Note (facultative) : ex. cliente absente, rappeler demain"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    {nextStatuses.map((s) => (
                      <Button
                        key={s}
                        size="small"
                        variant={s === "cancelled" || s === "failed" || s === "returned" ? "secondary" : "primary"}
                        isLoading={changeStatus.isPending && changeStatus.variables === s}
                        disabled={changeStatus.isPending}
                        onClick={() => {
                          if (s === "cancelled" && !window.confirm("Annuler cette livraison ?")) return
                          changeStatus.mutate(s)
                        }}
                      >
                        {STATUS_ACTIONS[s]}
                      </Button>
                    ))}
                  </div>
                  {nextStatuses.includes("delivered") && Number(delivery.cod_amount) > 0 && (
                    <Text size="xsmall" className="text-ui-fg-subtle">
                      « Livrée et encaissée » marque aussi la commande comme livrée et payée.
                    </Text>
                  )}
                </>
              ) : (
                <Text size="small" className="text-ui-fg-subtle">Livraison terminée.</Text>
              )}
            </div>
          </Container>

          <Container className="divide-y p-0">
            <div className="px-6 py-4"><Heading level="h2">Historique</Heading></div>
            <ol className="flex flex-col gap-y-3 px-6 py-4">
              {history.map((entry, i) => (
                <li key={i} className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <StatusBadge color={STATUS_COLORS[entry.status]}>{DELIVERY_STATUS_LABELS[entry.status]}</StatusBadge>
                    <Text size="xsmall" className="text-ui-fg-subtle">{formatDate(entry.at)}</Text>
                  </div>
                  {entry.note && <Text size="small" className="mt-1">{entry.note}</Text>}
                </li>
              ))}
            </ol>
          </Container>
        </div>
      </div>
    </div>
  )
}

export const handle = {
  breadcrumb: () => "Détail",
}

export default DeliveryDetailPage
