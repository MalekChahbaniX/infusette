import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Badge,
  Button,
  Checkbox,
  Container,
  Drawer,
  Heading,
  Input,
  Label,
  Select,
  Switch,
  Table,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import { GOUVERNORATS } from "../../../../lib/gouvernorats"
import { api, errorMessage, type Company, type Courier } from "../../../lib/delivery"

type Form = Record<string, string | boolean | string[]>

const Field = ({
  label,
  value,
  onChange,
  hint,
  multiline,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  multiline?: boolean
}) => (
  <div className="flex flex-col gap-y-1">
    <Label size="small">{label}</Label>
    {multiline ? (
      <Textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
    ) : (
      <Input size="small" value={value} onChange={(e) => onChange(e.target.value)} />
    )}
    {hint && <Text size="xsmall" className="text-ui-fg-subtle">{hint}</Text>}
  </div>
)

const emptyCompany: Form = { name: "", code: "", contact_name: "", phone: "", email: "", tracking_url: "", notes: "", is_active: true }
const emptyCourier: Form = { name: "", phone: "", company_id: "", gouvernorats: [], notes: "", is_active: true }

/** Sociétés de livraison et livreurs : ajout, modification, activation. */
const PartnersPage = () => {
  const queryClient = useQueryClient()
  const { data: companies } = useQuery({ queryKey: ["infusette-companies"], queryFn: api.companies })
  const { data: couriers } = useQuery({ queryKey: ["infusette-couriers"], queryFn: api.couriers })

  const [editing, setEditing] = useState<{ kind: "company" | "courier"; id: string | null } | null>(null)
  const [form, setForm] = useState<Form>(emptyCompany)
  const set = (key: string) => (value: string | boolean | string[]) => setForm((f) => ({ ...f, [key]: value }))

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["infusette-companies"] })
    queryClient.invalidateQueries({ queryKey: ["infusette-couriers"] })
  }

  const save = useMutation({
    mutationFn: async () => {
      if (!editing) return
      if (editing.kind === "company") {
        return api.saveCompany(editing.id, form)
      }
      return api.saveCourier(editing.id, {
        ...form,
        company_id: form.company_id || null,
        gouvernorats: (form.gouvernorats as string[]).length ? form.gouvernorats : null,
      })
    },
    onSuccess: () => {
      toast.success("Enregistré")
      setEditing(null)
      refresh()
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const toggle = useMutation({
    mutationFn: ({ kind, id, is_active }: { kind: "company" | "courier"; id: string; is_active: boolean }) =>
      kind === "company" ? api.saveCompany(id, { is_active }) : api.saveCourier(id, { is_active }),
    onSuccess: refresh,
    onError: (e) => toast.error(errorMessage(e)),
  })

  const remove = useMutation({
    mutationFn: ({ kind, id }: { kind: "company" | "courier"; id: string }) =>
      kind === "company" ? api.deleteCompany(id) : api.deleteCourier(id),
    onSuccess: () => {
      toast.success("Supprimé")
      setEditing(null)
      refresh()
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const openCompany = (c?: Company) => {
    setForm(c ? {
      name: c.name, code: c.code, contact_name: c.contact_name ?? "", phone: c.phone ?? "",
      email: c.email ?? "", tracking_url: c.tracking_url ?? "", notes: c.notes ?? "", is_active: c.is_active,
    } : emptyCompany)
    setEditing({ kind: "company", id: c?.id ?? null })
  }
  const openCourier = (c?: Courier) => {
    setForm(c ? {
      name: c.name, phone: c.phone, company_id: c.company_id ?? "", gouvernorats: c.gouvernorats ?? [],
      notes: c.notes ?? "", is_active: c.is_active,
    } : emptyCourier)
    setEditing({ kind: "courier", id: c?.id ?? null })
  }

  const selectedGouvernorats = (form.gouvernorats as string[] | undefined) ?? []

  return (
    <div className="flex flex-col gap-y-3">
      <Container className="divide-y p-0">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <Heading level="h1">Sociétés de livraison</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Le « code » doit apparaître dans le nom du mode de livraison choisi par la cliente
              (ex. « Aramex ») pour que la commande soit attribuée automatiquement.
            </Text>
          </div>
          <Button size="small" variant="secondary" onClick={() => openCompany()}>Ajouter</Button>
        </div>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Nom</Table.HeaderCell>
              <Table.HeaderCell>Code</Table.HeaderCell>
              <Table.HeaderCell>Contact</Table.HeaderCell>
              <Table.HeaderCell>Active</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {companies?.companies.map((c) => (
              <Table.Row key={c.id} className="cursor-pointer" onClick={() => openCompany(c)}>
                <Table.Cell>{c.name}</Table.Cell>
                <Table.Cell><Badge size="2xsmall">{c.code}</Badge></Table.Cell>
                <Table.Cell>{[c.contact_name, c.phone].filter(Boolean).join(" · ") || "—"}</Table.Cell>
                <Table.Cell onClick={(e) => e.stopPropagation()}>
                  <Switch
                    checked={c.is_active}
                    onCheckedChange={(is_active) => toggle.mutate({ kind: "company", id: c.id, is_active })}
                    aria-label={`Activer ${c.name}`}
                  />
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Container>

      <Container className="divide-y p-0">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <Heading level="h1">Livreurs</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Livreurs internes ou d'une société. Un livreur désactivé n'est plus proposé à l'assignation.
            </Text>
          </div>
          <Button size="small" variant="secondary" onClick={() => openCourier()}>Ajouter</Button>
        </div>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Nom</Table.HeaderCell>
              <Table.HeaderCell>Téléphone</Table.HeaderCell>
              <Table.HeaderCell>Société</Table.HeaderCell>
              <Table.HeaderCell>Zones</Table.HeaderCell>
              <Table.HeaderCell>Actif</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {couriers?.couriers.map((c) => (
              <Table.Row key={c.id} className="cursor-pointer" onClick={() => openCourier(c)}>
                <Table.Cell>{c.name}</Table.Cell>
                <Table.Cell>{c.phone}</Table.Cell>
                <Table.Cell>{c.company?.name ?? "Interne"}</Table.Cell>
                <Table.Cell>
                  {c.gouvernorats?.length
                    ? c.gouvernorats.map((code) => GOUVERNORATS.find((g) => g.code === code)?.fr ?? code).join(", ")
                    : "Toute la Tunisie"}
                </Table.Cell>
                <Table.Cell onClick={(e) => e.stopPropagation()}>
                  <Switch
                    checked={c.is_active}
                    onCheckedChange={(is_active) => toggle.mutate({ kind: "courier", id: c.id, is_active })}
                    aria-label={`Activer ${c.name}`}
                  />
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Container>

      <Drawer open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>
              {editing?.id ? "Modifier" : "Ajouter"} {editing?.kind === "company" ? "une société" : "un livreur"}
            </Drawer.Title>
          </Drawer.Header>
          <Drawer.Body className="flex flex-col gap-y-4 overflow-y-auto">
            {editing?.kind === "company" ? (
              <>
                <Field label="Nom" value={form.name as string} onChange={set("name")} />
                <Field label="Code" value={form.code as string} onChange={set("code")} hint="Minuscules et tirets, ex. aramex, first-delivery." />
                <Field label="Contact" value={form.contact_name as string} onChange={set("contact_name")} />
                <Field label="Téléphone" value={form.phone as string} onChange={set("phone")} />
                <Field label="Email" value={form.email as string} onChange={set("email")} />
                <Field label="Lien de suivi" value={form.tracking_url as string} onChange={set("tracking_url")} hint="{tracking} est remplacé par le n° de suivi." />
                <Field label="Notes" value={form.notes as string} onChange={set("notes")} multiline />
              </>
            ) : (
              <>
                <Field label="Nom" value={form.name as string} onChange={set("name")} />
                <Field label="Téléphone" value={form.phone as string} onChange={set("phone")} />
                <div className="flex flex-col gap-y-1">
                  <Label size="small">Société</Label>
                  <Select size="small" value={(form.company_id as string) || "none"} onValueChange={(v) => set("company_id")(v === "none" ? "" : v)}>
                    <Select.Trigger><Select.Value /></Select.Trigger>
                    <Select.Content>
                      <Select.Item value="none">Interne (Infusette)</Select.Item>
                      {companies?.companies.map((c) => <Select.Item key={c.id} value={c.id}>{c.name}</Select.Item>)}
                    </Select.Content>
                  </Select>
                </div>
                <div className="flex flex-col gap-y-2">
                  <Label size="small">Gouvernorats couverts (aucun = toute la Tunisie)</Label>
                  <div className="grid grid-cols-2 gap-1">
                    {GOUVERNORATS.map((g) => (
                      <label key={g.code} className="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked={selectedGouvernorats.includes(g.code)}
                          onCheckedChange={(checked) =>
                            set("gouvernorats")(
                              checked
                                ? [...selectedGouvernorats, g.code]
                                : selectedGouvernorats.filter((c) => c !== g.code)
                            )
                          }
                        />
                        {g.fr}
                      </label>
                    ))}
                  </div>
                </div>
                <Field label="Notes" value={form.notes as string} onChange={set("notes")} multiline />
              </>
            )}
          </Drawer.Body>
          <Drawer.Footer>
            {editing?.id && (
              <Button
                variant="danger"
                size="small"
                className="mr-auto"
                isLoading={remove.isPending}
                onClick={() => window.confirm("Supprimer définitivement ?") && remove.mutate({ kind: editing.kind, id: editing.id! })}
              >
                Supprimer
              </Button>
            )}
            <Drawer.Close asChild>
              <Button variant="secondary" size="small">Annuler</Button>
            </Drawer.Close>
            <Button size="small" isLoading={save.isPending} onClick={() => save.mutate()}>Enregistrer</Button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>
    </div>
  )
}

export const config = defineRouteConfig({ label: "Livreurs & sociétés" })

export const handle = { breadcrumb: () => "Livreurs & sociétés" }

export default PartnersPage
