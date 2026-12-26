import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import { Button, Container, Heading, Input, Label, Tabs, Text, Textarea, toast } from "@medusajs/ui"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import { sdk } from "../lib/sdk"

type Ingredient = { name: string; benefit?: string }
type Content = { ingredients?: Ingredient[]; highlights?: string[]; symptoms?: string[] }
type Meta = Content & { sachets?: number; weight_grams?: number; ar?: Content }

// Un élément par ligne ; ingrédients au format « Nom — bienfait ».
const linesToList = (text: string) =>
  text.split("\n").map((l) => l.trim()).filter(Boolean)
const listToLines = (list?: string[]) => (list ?? []).join("\n")
const ingredientsToLines = (list?: Ingredient[]) =>
  (list ?? []).map((i) => (i.benefit ? `${i.name} — ${i.benefit}` : i.name)).join("\n")
const linesToIngredients = (text: string): Ingredient[] =>
  linesToList(text).map((line) => {
    const [name, ...rest] = line.split(/\s+[—–-]\s+/)
    const benefit = rest.join(" — ").trim()
    return benefit ? { name: name.trim(), benefit } : { name: name.trim() }
  })

type LangForm = { ingredients: string; highlights: string; symptoms: string }

const toForm = (content?: Content): LangForm => ({
  ingredients: ingredientsToLines(content?.ingredients),
  highlights: listToLines(content?.highlights),
  symptoms: listToLines(content?.symptoms),
})

const fromForm = (form: LangForm): Content => ({
  ingredients: linesToIngredients(form.ingredients),
  highlights: linesToList(form.highlights),
  symptoms: linesToList(form.symptoms),
})

const LangFields = ({
  form,
  onChange,
  dir,
}: {
  form: LangForm
  onChange: (form: LangForm) => void
  dir: "ltr" | "rtl"
}) => (
  <div className="flex flex-col gap-y-4 pt-4" dir={dir}>
    <div className="flex flex-col gap-y-1">
      <Label size="small">Ingrédients (un par ligne : « Nom — bienfait »)</Label>
      <Textarea rows={6} value={form.ingredients} onChange={(e) => onChange({ ...form, ingredients: e.target.value })} />
    </div>
    <div className="flex flex-col gap-y-1">
      <Label size="small">Points forts (un par ligne)</Label>
      <Textarea rows={3} value={form.highlights} onChange={(e) => onChange({ ...form, highlights: e.target.value })} />
    </div>
    <div className="flex flex-col gap-y-1">
      <Label size="small">Symptômes / mots-clés de recherche (un par ligne)</Label>
      <Textarea rows={5} value={form.symptoms} onChange={(e) => onChange({ ...form, symptoms: e.target.value })} />
    </div>
  </div>
)

/**
 * « Contenu Infusette » sur la fiche produit : ingrédients, points forts et
 * symptômes (recherche « Décrivez vos douleurs »), en français et en arabe.
 * Stocké dans les métadonnées du produit (`metadata` et `metadata.ar`).
 */
const ProductContentWidget = ({ data: product }: DetailWidgetProps<AdminProduct>) => {
  const queryClient = useQueryClient()
  const meta = (product.metadata ?? {}) as Meta

  const [sachets, setSachets] = useState(meta.sachets ? String(meta.sachets) : "")
  const [weight, setWeight] = useState(meta.weight_grams ? String(meta.weight_grams) : "")
  const [fr, setFr] = useState<LangForm>(toForm(meta))
  const [ar, setAr] = useState<LangForm>(toForm(meta.ar))

  const mutation = useMutation({
    mutationFn: () =>
      sdk.admin.product.update(product.id, {
        metadata: {
          ...(product.metadata ?? {}),
          sachets: sachets ? Number(sachets) : null,
          weight_grams: weight ? Number(weight) : null,
          ...fromForm(fr),
          ar: fromForm(ar),
        },
      }),
    onSuccess: () => {
      toast.success("Contenu enregistré")
      queryClient.invalidateQueries({ queryKey: ["products"] })
      queryClient.invalidateQueries({ queryKey: ["product"] })
    },
    onError: () => toast.error("Enregistrement impossible"),
  })

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Contenu Infusette</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Affiché sur la fiche produit et utilisé par la recherche par symptôme.
          </Text>
        </div>
        <Button size="small" variant="secondary" isLoading={mutation.isPending} onClick={() => mutation.mutate()}>
          Enregistrer
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-4 px-6 py-4">
        <div className="flex flex-col gap-y-1">
          <Label size="small">Nombre de sachets</Label>
          <Input type="number" min={0} value={sachets} onChange={(e) => setSachets(e.target.value)} />
        </div>
        <div className="flex flex-col gap-y-1">
          <Label size="small">Poids (g)</Label>
          <Input type="number" min={0} value={weight} onChange={(e) => setWeight(e.target.value)} />
        </div>
      </div>
      <div className="px-6 py-4">
        <Tabs defaultValue="fr">
          <Tabs.List>
            <Tabs.Trigger value="fr">Français</Tabs.Trigger>
            <Tabs.Trigger value="ar">العربية</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="fr">
            <LangFields form={fr} onChange={setFr} dir="ltr" />
          </Tabs.Content>
          <Tabs.Content value="ar">
            <LangFields form={ar} onChange={setAr} dir="rtl" />
          </Tabs.Content>
        </Tabs>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details",
})

export default ProductContentWidget
