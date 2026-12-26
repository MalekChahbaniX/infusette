import { defineRouteConfig } from "@medusajs/admin-sdk"
import { RocketLaunch } from "@medusajs/icons"
import {
  Button,
  Checkbox,
  Container,
  Heading,
  Input,
  Select,
  StatusBadge,
  Table,
  Text,
} from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import {
  api,
  DELIVERY_STATUS_LABELS,
  formatDate,
  formatTnd,
  STATUS_COLORS,
  type DeliveryStatus,
} from "../../lib/delivery"
import { printSlips } from "../../lib/slip"

const PAGE_SIZE = 50
const TABS: { value: DeliveryStatus | ""; label: string }[] = [
  { value: "", label: "Toutes" },
  { value: "pending", label: "À préparer" },
  { value: "ready", label: "Prêtes" },
  { value: "shipped", label: "En livraison" },
  { value: "failed", label: "Échecs" },
  { value: "delivered", label: "Livrées" },
  { value: "returned", label: "Retours" },
  { value: "cancelled", label: "Annulées" },
]

/** Liste des livraisons : filtre par statut, société, livreur ; impression des bordereaux. */
const DeliveriesPage = () => {
  const navigate = useNavigate()
  const [status, setStatus] = useState<DeliveryStatus | "">("pending")
  const [companyId, setCompanyId] = useState("")
  const [courierId, setCourierId] = useState("")
  const [q, setQ] = useState("")
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<string[]>([])

  const { data, isLoading } = useQuery({
    queryKey: ["infusette-deliveries", status, companyId, courierId, q, page],
    queryFn: () =>
      api.deliveries({
        status: status || undefined,
        company_id: companyId || undefined,
        courier_id: courierId || undefined,
        q: q || undefined,
        offset: page * PAGE_SIZE,
        limit: PAGE_SIZE,
      }),
  })
  const { data: companies } = useQuery({ queryKey: ["infusette-companies"], queryFn: api.companies })
  const { data: couriers } = useQuery({ queryKey: ["infusette-couriers"], queryFn: api.couriers })

  const deliveries = data?.deliveries ?? []
  const count = data?.count ?? 0
  const allSelected = deliveries.length > 0 && deliveries.every((d) => selected.includes(d.id))
  const reset = () => {
    setPage(0)
    setSelected([])
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div>
          <Heading level="h1">Livraisons</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Chaque commande crée une livraison « À préparer ». Assignez un livreur, imprimez le
            bordereau, puis suivez le colis jusqu'à l'encaissement.
          </Text>
        </div>
        <div className="flex gap-2">
          <Button size="small" variant="secondary" asChild>
            <Link to="/deliveries/partners">Livreurs & sociétés</Link>
          </Button>
          <Button size="small" variant="secondary" asChild>
            <Link to="/deliveries/cod">Encaissements</Link>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 px-6 py-3">
        {TABS.map((tab) => (
          <Button
            key={tab.value || "all"}
            size="small"
            variant={status === tab.value ? "primary" : "transparent"}
            onClick={() => {
              setStatus(tab.value)
              reset()
            }}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 px-6 py-3">
        <div className="w-60">
          <Input
            type="search"
            size="small"
            placeholder="N° de commande, cliente, téléphone"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              reset()
            }}
          />
        </div>
        <div className="w-48">
          <Select size="small" value={companyId || "all"} onValueChange={(v) => { setCompanyId(v === "all" ? "" : v); reset() }}>
            <Select.Trigger><Select.Value placeholder="Société" /></Select.Trigger>
            <Select.Content>
              <Select.Item value="all">Toutes les sociétés</Select.Item>
              <Select.Item value="none">Sans société</Select.Item>
              {companies?.companies.map((c) => (
                <Select.Item key={c.id} value={c.id}>{c.name}</Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
        <div className="w-48">
          <Select size="small" value={courierId || "all"} onValueChange={(v) => { setCourierId(v === "all" ? "" : v); reset() }}>
            <Select.Trigger><Select.Value placeholder="Livreur" /></Select.Trigger>
            <Select.Content>
              <Select.Item value="all">Tous les livreurs</Select.Item>
              <Select.Item value="none">Sans livreur</Select.Item>
              {couriers?.couriers.map((c) => (
                <Select.Item key={c.id} value={c.id}>{c.name}</Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
        <div className="ml-auto">
          <Button
            size="small"
            variant="secondary"
            disabled={!selected.length}
            onClick={() => printSlips(deliveries.filter((d) => selected.includes(d.id)))}
          >
            Imprimer {selected.length ? `${selected.length} ` : ""}bordereau{selected.length > 1 ? "x" : ""}
          </Button>
        </div>
      </div>

      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell className="w-10">
              <Checkbox
                checked={allSelected}
                onCheckedChange={(checked) => setSelected(checked ? deliveries.map((d) => d.id) : [])}
                aria-label="Tout sélectionner"
              />
            </Table.HeaderCell>
            <Table.HeaderCell>Commande</Table.HeaderCell>
            <Table.HeaderCell>Cliente</Table.HeaderCell>
            <Table.HeaderCell>Gouvernorat</Table.HeaderCell>
            <Table.HeaderCell>Société / livreur</Table.HeaderCell>
            <Table.HeaderCell>Statut</Table.HeaderCell>
            <Table.HeaderCell className="text-right">À encaisser</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {isLoading && (
            <Table.Row><td colSpan={7} className="px-6 py-4 text-ui-fg-subtle">Chargement…</td></Table.Row>
          )}
          {!isLoading && !deliveries.length && (
            <Table.Row><td colSpan={7} className="px-6 py-4 text-ui-fg-subtle">Aucune livraison.</td></Table.Row>
          )}
          {deliveries.map((d) => (
            <Table.Row
              key={d.id}
              className="cursor-pointer"
              onClick={() => navigate(`/deliveries/${d.id}`)}
            >
              <Table.Cell onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selected.includes(d.id)}
                  onCheckedChange={(checked) =>
                    setSelected((prev) => (checked ? [...prev, d.id] : prev.filter((id) => id !== d.id)))
                  }
                  aria-label={`Sélectionner la commande ${d.order_display_id}`}
                />
              </Table.Cell>
              <Table.Cell>
                <div className="font-medium">n° {d.order_display_id}</div>
                <div className="text-ui-fg-subtle text-xs">{formatDate(d.created_at)}</div>
              </Table.Cell>
              <Table.Cell>
                <div>{d.customer_name}</div>
                <div className="text-ui-fg-subtle text-xs">{d.phone}</div>
              </Table.Cell>
              <Table.Cell>
                <div>{d.gouvernorat ?? "—"}</div>
                <div className="text-ui-fg-subtle text-xs">{d.city}</div>
              </Table.Cell>
              <Table.Cell>
                <div>{d.company?.name ?? <span className="text-ui-fg-muted">—</span>}</div>
                <div className="text-ui-fg-subtle text-xs">{d.courier?.name ?? "Non assignée"}</div>
              </Table.Cell>
              <Table.Cell>
                <StatusBadge color={STATUS_COLORS[d.status]}>{DELIVERY_STATUS_LABELS[d.status]}</StatusBadge>
              </Table.Cell>
              <Table.Cell className="text-right">
                {Number(d.cod_amount) > 0 ? formatTnd(d.cod_amount) : "Payée"}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <Table.Pagination
        count={count}
        pageSize={PAGE_SIZE}
        pageIndex={page}
        pageCount={Math.max(1, Math.ceil(count / PAGE_SIZE))}
        canPreviousPage={page > 0}
        canNextPage={(page + 1) * PAGE_SIZE < count}
        previousPage={() => setPage((p) => p - 1)}
        nextPage={() => setPage((p) => p + 1)}
        translations={{ of: "sur", results: "livraisons", pages: "pages", prev: "Précédent", next: "Suivant" }}
      />
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Livraisons",
  icon: RocketLaunch,
})

export default DeliveriesPage
