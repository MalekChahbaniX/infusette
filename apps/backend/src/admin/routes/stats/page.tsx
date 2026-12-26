import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ChartBar } from "@medusajs/icons"
import { Button, Container, Heading, Input, Table, Text, toast } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"

import { RevenueChart, type Point } from "../../components/revenue-chart"
import { useChartColor } from "../../lib/brand"
import { DELIVERY_STATUS_LABELS, formatTnd, type DeliveryStatus } from "../../lib/delivery"
import { sdk } from "../../lib/sdk"

type Group = { key: string; orders: number; revenue: number }
type Summary = {
  revenue: number
  orders: number
  average_order: number
  items_sold: number
  customers: number
  shipping: number
  discounts: number
}
type Stats = {
  period: { from: string; to: string; granularity: "day" | "month" }
  previous_period: { from: string; to: string }
  summary: Summary & { canceled: number }
  previous: Summary
  series: Point[]
  top_products: { title: string; quantity: number; revenue: number }[]
  gouvernorats: Group[]
  payments: Group[]
  languages: Group[]
  shipping_methods: Group[]
  deliveries: {
    total: number
    by_status: Record<string, number>
    success_rate: number | null
    average_hours: number | null
    companies: { name: string; total: number; delivered: number; failed: number; success_rate: number | null; average_hours: number | null }[]
  }
}

const iso = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" })
const today = () => new Date()
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000)

const PRESETS: { label: string; range: () => [string, string] }[] = [
  { label: "7 jours", range: () => [iso(daysAgo(6)), iso(today())] },
  { label: "30 jours", range: () => [iso(daysAgo(29)), iso(today())] },
  { label: "90 jours", range: () => [iso(daysAgo(89)), iso(today())] },
  { label: "Ce mois", range: () => [iso(today()).slice(0, 8) + "01", iso(today())] },
  { label: "Cette année", range: () => [iso(today()).slice(0, 5) + "01-01", iso(today())] },
]

const frDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR")
const percent = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)} %`)
const duration = (hours: number | null) =>
  hours === null ? "—" : hours < 24 ? `${Math.max(1, Math.round(hours))} h` : `${(hours / 24).toFixed(1).replace(".", ",")} j`

/** Variation par rapport à la période précédente (flèche + texte, jamais la couleur seule). */
const Delta = ({ now, before }: { now: number; before: number }) => {
  if (!before) {
    return <Text size="xsmall" className="text-ui-fg-muted">{now ? "Nouveau sur la période" : "—"}</Text>
  }
  const change = (now - before) / before
  const up = change >= 0
  return (
    <Text size="xsmall" className={up ? "text-ui-tag-green-text" : "text-ui-tag-red-text"}>
      {up ? "▲" : "▼"} {up ? "+" : ""}{Math.round(change * 100)} % vs période précédente
    </Text>
  )
}

const Kpi = ({ label, value, now, before }: { label: string; value: string; now: number; before: number }) => (
  <Container className="flex flex-col gap-1 px-5 py-4">
    <Text size="small" className="text-ui-fg-subtle">{label}</Text>
    <Heading level="h2" className="text-2xl">{value}</Heading>
    <Delta now={now} before={before} />
  </Container>
)

/** Tableau avec barre horizontale proportionnelle (une seule série, couleur de la marque). */
const BarTable = ({
  title,
  rows,
  valueLabel,
}: {
  title: string
  rows: { label: string; value: number; display: string; sub?: string }[]
  valueLabel: string
}) => {
  const max = Math.max(1, ...rows.map((r) => r.value))
  const color = useChartColor()
  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4"><Heading level="h2">{title}</Heading></div>
      {!rows.length ? (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">Aucune donnée sur la période.</Text>
      ) : (
        <div className="flex flex-col gap-3 px-6 py-4">
          <div className="text-ui-fg-muted flex justify-between text-xs"><span /><span>{valueLabel}</span></div>
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-ui-fg-base truncate">{r.label}</span>
                <span className="text-ui-fg-base shrink-0 font-medium">
                  {r.display}
                  {r.sub && <span className="text-ui-fg-subtle font-normal"> · {r.sub}</span>}
                </span>
              </div>
              <div className="bg-ui-bg-component h-2 w-full rounded-full">
                <div
                  className="h-2 rounded-full"
                  style={{ width: `${Math.max(2, (r.value / max) * 100)}%`, backgroundColor: color }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Container>
  )
}

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`

/** Page « Statistiques » : ventes, produits, régions, livraisons, exports CSV. */
const StatsPage = () => {
  const [[from, to], setRange] = useState<[string, string]>(PRESETS[1].range())
  const [showTable, setShowTable] = useState(false)
  const [exporting, setExporting] = useState<string | null>(null)

  const { data, isLoading, isError } = useQuery({
    queryKey: ["infusette-stats", from, to],
    queryFn: () => sdk.client.fetch<Stats>("/admin/stats", { query: { from, to } }),
  })

  const download = async (type: "orders" | "deliveries" | "customers") => {
    setExporting(type)
    try {
      const base = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "")
      const response = await fetch(`${base}/admin/exports/${type}?from=${from}&to=${to}`, {
        credentials: "include",
      })
      if (!response.ok) throw new Error(String(response.status))
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `infusette-${type}-${from}_${to}.csv`
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error("Export impossible")
    } finally {
      setExporting(null)
    }
  }

  const s = data?.summary
  const p = data?.previous

  return (
    <div className="flex flex-col gap-y-3">
      <Container className="flex flex-col gap-4 px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Heading level="h1">Statistiques</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Commandes annulées exclues. Montants TTC, livraison comprise.
            </Text>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="small" variant="secondary" isLoading={exporting === "orders"} onClick={() => download("orders")}>
              Exporter les commandes
            </Button>
            <Button size="small" variant="secondary" isLoading={exporting === "deliveries"} onClick={() => download("deliveries")}>
              Exporter les livraisons
            </Button>
            <Button size="small" variant="secondary" isLoading={exporting === "customers"} onClick={() => download("customers")}>
              Exporter les clientes
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((preset) => {
            const [f, t] = preset.range()
            return (
              <Button
                key={preset.label}
                size="small"
                variant={f === from && t === to ? "primary" : "transparent"}
                onClick={() => setRange([f, t])}
              >
                {preset.label}
              </Button>
            )
          })}
          <div className="flex items-center gap-2">
            <Input size="small" type="date" value={from} max={to} onChange={(e) => e.target.value && setRange([e.target.value, to])} aria-label="Du" />
            <Text size="small">au</Text>
            <Input size="small" type="date" value={to} min={from} onChange={(e) => e.target.value && setRange([from, e.target.value])} aria-label="Au" />
          </div>
        </div>
        {data && (
          <Text size="xsmall" className="text-ui-fg-muted">
            Du {frDate(data.period.from)} au {frDate(data.period.to)} — comparé au {frDate(data.previous_period.from)} → {frDate(data.previous_period.to)}
          </Text>
        )}
      </Container>

      {isLoading && <Container className="px-6 py-4"><Text>Chargement…</Text></Container>}
      {isError && <Container className="px-6 py-4"><Text className="text-ui-fg-error">Statistiques indisponibles.</Text></Container>}

      {s && p && data && (
        <>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <Kpi label="Chiffre d'affaires" value={formatTnd(s.revenue)} now={s.revenue} before={p.revenue} />
            <Kpi label="Commandes" value={String(s.orders)} now={s.orders} before={p.orders} />
            <Kpi label="Panier moyen" value={formatTnd(s.average_order)} now={s.average_order} before={p.average_order} />
            <Kpi label="Coffrets vendus" value={String(s.items_sold)} now={s.items_sold} before={p.items_sold} />
            <Kpi label="Clientes" value={String(s.customers)} now={s.customers} before={p.customers} />
          </div>

          <Container className="divide-y p-0">
            <div className="flex items-center justify-between px-6 py-4">
              <div>
                <Heading level="h2">
                  Chiffre d'affaires par {data.period.granularity === "month" ? "mois" : "jour"}
                </Heading>
                <Text size="xsmall" className="text-ui-fg-subtle">
                  Dont livraison {formatTnd(s.shipping)}
                  {s.discounts ? ` · réductions ${formatTnd(s.discounts)}` : ""}
                  {s.canceled ? ` · ${plural(s.canceled, "commande annulée")} non comptée${s.canceled > 1 ? "s" : ""}` : ""}
                </Text>
              </div>
              <Button size="small" variant="transparent" onClick={() => setShowTable((v) => !v)}>
                {showTable ? "Voir le graphique" : "Voir le tableau"}
              </Button>
            </div>
            <div className="px-6 py-4">
              {showTable ? (
                <Table>
                  <Table.Header>
                    <Table.Row>
                      <Table.HeaderCell>Date</Table.HeaderCell>
                      <Table.HeaderCell className="text-right">Commandes</Table.HeaderCell>
                      <Table.HeaderCell className="text-right">Chiffre d'affaires</Table.HeaderCell>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {data.series.filter((d) => d.orders).map((d) => (
                      <Table.Row key={d.date}>
                        <Table.Cell>{data.period.granularity === "month" ? d.date : frDate(d.date)}</Table.Cell>
                        <Table.Cell className="text-right">{d.orders}</Table.Cell>
                        <Table.Cell className="text-right">{formatTnd(d.revenue)}</Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              ) : (
                <RevenueChart data={data.series} monthly={data.period.granularity === "month"} format={formatTnd} />
              )}
            </div>
          </Container>

          <div className="grid gap-3 xl:grid-cols-2">
            <BarTable
              title="Coffrets les plus vendus"
              valueLabel="Chiffre d'affaires · quantité"
              rows={data.top_products.map((r) => ({ label: r.title, value: r.revenue, display: formatTnd(r.revenue), sub: `${r.quantity}` }))}
            />
            <BarTable
              title="Ventes par gouvernorat"
              valueLabel="Chiffre d'affaires · commandes"
              rows={data.gouvernorats.map((r) => ({ label: r.key, value: r.revenue, display: formatTnd(r.revenue), sub: plural(r.orders, "cmd") }))}
            />
            <BarTable
              title="Modes de paiement"
              valueLabel="Commandes"
              rows={data.payments.map((r) => ({ label: r.key, value: r.orders, display: String(r.orders), sub: formatTnd(r.revenue) }))}
            />
            <BarTable
              title="Langue de commande"
              valueLabel="Commandes"
              rows={data.languages.map((r) => ({ label: r.key, value: r.orders, display: String(r.orders), sub: formatTnd(r.revenue) }))}
            />
          </div>

          <Container className="divide-y p-0">
            <div className="px-6 py-4">
              <Heading level="h2">Livraisons de la période</Heading>
              <Text size="xsmall" className="text-ui-fg-subtle">
                Taux de réussite = livrées ÷ (livrées + échecs + retours).
              </Text>
            </div>
            <div className="grid gap-6 px-6 py-4 md:grid-cols-4">
              <div><Text size="small" className="text-ui-fg-subtle">Livraisons</Text><Heading level="h2">{data.deliveries.total}</Heading></div>
              <div><Text size="small" className="text-ui-fg-subtle">Taux de réussite</Text><Heading level="h2">{percent(data.deliveries.success_rate)}</Heading></div>
              <div><Text size="small" className="text-ui-fg-subtle">Délai moyen (commande → livrée)</Text><Heading level="h2">{duration(data.deliveries.average_hours)}</Heading></div>
              <div className="flex flex-col gap-1">
                <Text size="small" className="text-ui-fg-subtle">Par statut</Text>
                {Object.entries(data.deliveries.by_status).map(([status, count]) => (
                  <Text key={status} size="small">{DELIVERY_STATUS_LABELS[status as DeliveryStatus] ?? status} : {count}</Text>
                ))}
              </div>
            </div>
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell>Société</Table.HeaderCell>
                  <Table.HeaderCell className="text-right">Livraisons</Table.HeaderCell>
                  <Table.HeaderCell className="text-right">Livrées</Table.HeaderCell>
                  <Table.HeaderCell className="text-right">Échecs / retours</Table.HeaderCell>
                  <Table.HeaderCell className="text-right">Réussite</Table.HeaderCell>
                  <Table.HeaderCell className="text-right">Délai moyen</Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {data.deliveries.companies.map((c) => (
                  <Table.Row key={c.name}>
                    <Table.Cell>{c.name}</Table.Cell>
                    <Table.Cell className="text-right">{c.total}</Table.Cell>
                    <Table.Cell className="text-right">{c.delivered}</Table.Cell>
                    <Table.Cell className="text-right">{c.failed}</Table.Cell>
                    <Table.Cell className="text-right">{percent(c.success_rate)}</Table.Cell>
                    <Table.Cell className="text-right">{duration(c.average_hours)}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </Container>
        </>
      )}
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Statistiques",
  icon: ChartBar,
})

export default StatsPage
