import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Button, Checkbox, Container, Heading, Input, Table, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { Link } from "react-router-dom"

import { api, errorMessage, formatDate, formatTnd } from "../../../lib/delivery"

/**
 * Encaissements (paiement à la livraison) : argent en route, argent encaissé
 * par les livreurs mais pas encore reversé, et pointage des versements.
 */
const CodPage = () => {
  const queryClient = useQueryClient()
  const { data } = useQuery({ queryKey: ["infusette-cod"], queryFn: api.codSummary })
  const [selected, setSelected] = useState<string[]>([])
  const [reference, setReference] = useState("")

  const pending = data?.to_remit ?? []
  const selectedTotal = pending
    .filter((d) => selected.includes(d.id))
    .reduce((sum, d) => sum + Number(d.cod_amount), 0)

  const remit = useMutation({
    mutationFn: () => api.remit(selected, reference),
    onSuccess: ({ count }) => {
      toast.success(`${count} livraison(s) pointée(s) comme reversée(s)`)
      setSelected([])
      setReference("")
      queryClient.invalidateQueries({ queryKey: ["infusette-cod"] })
      queryClient.invalidateQueries({ queryKey: ["infusette-deliveries"] })
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  return (
    <div className="flex flex-col gap-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        <Container className="px-6 py-4">
          <Text size="small" className="text-ui-fg-subtle">Encaissé par les livreurs, à reverser</Text>
          <Heading level="h1">{formatTnd(data?.totals.to_remit)}</Heading>
        </Container>
        <Container className="px-6 py-4">
          <Text size="small" className="text-ui-fg-subtle">En cours de livraison (pas encore encaissé)</Text>
          <Heading level="h1">{formatTnd(data?.totals.in_transit)}</Heading>
        </Container>
      </div>

      <Container className="divide-y p-0">
        <div className="px-6 py-4"><Heading level="h2">Par livreur / société</Heading></div>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Livreur / société</Table.HeaderCell>
              <Table.HeaderCell className="text-right">En livraison</Table.HeaderCell>
              <Table.HeaderCell className="text-right">À reverser</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {!data?.rows.length && (
              <Table.Row><td colSpan={3} className="px-6 py-4 text-ui-fg-subtle">Rien en attente.</td></Table.Row>
            )}
            {data?.rows.map((row) => (
              <Table.Row key={row.key}>
                <Table.Cell>{row.label}</Table.Cell>
                <Table.Cell className="text-right">
                  {formatTnd(row.in_transit.amount)} <span className="text-ui-fg-subtle">({row.in_transit.count})</span>
                </Table.Cell>
                <Table.Cell className="text-right font-medium">
                  {formatTnd(row.to_remit.amount)} <span className="text-ui-fg-subtle">({row.to_remit.count})</span>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Container>

      <Container className="divide-y p-0">
        <div className="flex flex-wrap items-end justify-between gap-3 px-6 py-4">
          <div>
            <Heading level="h2">Pointer un versement</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Cochez les commandes dont vous avez reçu l'argent, puis validez.
            </Text>
          </div>
          <div className="flex items-center gap-2">
            <Input
              size="small"
              placeholder="Référence (ex. virement Aramex 12/12)"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
            <Button size="small" disabled={!selected.length} isLoading={remit.isPending} onClick={() => remit.mutate()}>
              Reçu : {formatTnd(selectedTotal)}
            </Button>
          </div>
        </div>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell className="w-10">
                <Checkbox
                  checked={pending.length > 0 && pending.every((d) => selected.includes(d.id))}
                  onCheckedChange={(checked) => setSelected(checked ? pending.map((d) => d.id) : [])}
                  aria-label="Tout sélectionner"
                />
              </Table.HeaderCell>
              <Table.HeaderCell>Commande</Table.HeaderCell>
              <Table.HeaderCell>Cliente</Table.HeaderCell>
              <Table.HeaderCell>Livreur / société</Table.HeaderCell>
              <Table.HeaderCell>Encaissé le</Table.HeaderCell>
              <Table.HeaderCell className="text-right">Montant</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {!pending.length && (
              <Table.Row><td colSpan={6} className="px-6 py-4 text-ui-fg-subtle">Aucun montant à reverser.</td></Table.Row>
            )}
            {pending.map((d) => (
              <Table.Row key={d.id}>
                <Table.Cell>
                  <Checkbox
                    checked={selected.includes(d.id)}
                    onCheckedChange={(checked) =>
                      setSelected((prev) => (checked ? [...prev, d.id] : prev.filter((id) => id !== d.id)))
                    }
                    aria-label={`Commande ${d.order_display_id}`}
                  />
                </Table.Cell>
                <Table.Cell><Link className="text-ui-fg-interactive" to={`/deliveries/${d.id}`}>n° {d.order_display_id}</Link></Table.Cell>
                <Table.Cell>{d.customer_name}</Table.Cell>
                <Table.Cell>{d.courier?.name ?? d.company?.name ?? "—"}</Table.Cell>
                <Table.Cell>{formatDate(d.cod_collected_at)}</Table.Cell>
                <Table.Cell className="text-right">{formatTnd(d.cod_amount)}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Container>
    </div>
  )
}

export const config = defineRouteConfig({ label: "Encaissements" })

export const handle = { breadcrumb: () => "Encaissements" }

export default CodPage
