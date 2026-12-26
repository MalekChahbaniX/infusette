import { defineRouteConfig } from "@medusajs/admin-sdk"
import { AdjustmentsDone } from "@medusajs/icons"
import { Badge, Container, Heading, Switch, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { sdk } from "../../lib/sdk"

type FeatureState = {
  key: string
  group: string
  label: string
  description: string
  enabled: boolean
  default: boolean
}

const QUERY_KEY = ["infusette-features"]

/**
 * Page « Fonctionnalités » : active / désactive les fonctions de la boutique.
 * Les changements s'appliquent en quelques secondes, sans redémarrage.
 */
const FeaturesPage = () => {
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => sdk.client.fetch<{ features: FeatureState[] }>("/admin/features"),
  })

  const mutation = useMutation({
    mutationFn: ({ key, enabled }: { key: string; enabled: boolean }) =>
      sdk.client.fetch<{ features: FeatureState[] }>(`/admin/features/${key}`, {
        method: "POST",
        body: { enabled },
      }),
    onSuccess: (result, { key, enabled }) => {
      queryClient.setQueryData(QUERY_KEY, result)
      const label = result.features.find((f) => f.key === key)?.label ?? key
      toast.success(`${label} ${enabled ? "activé" : "désactivé"}`)
    },
    onError: () => toast.error("La modification n'a pas pu être enregistrée."),
  })

  const groups = (data?.features ?? []).reduce<Record<string, FeatureState[]>>(
    (acc, feature) => {
      ;(acc[feature.group] ??= []).push(feature)
      return acc
    },
    {}
  )

  return (
    <div className="flex flex-col gap-y-3">
      <Container className="px-6 py-4">
        <Heading level="h1">Fonctionnalités</Heading>
        <Text className="text-ui-fg-subtle" size="small">
          Activez ou désactivez les fonctions de la boutique Infusette. Les changements
          s'appliquent sur le site en moins d'une minute.
        </Text>
      </Container>

      {isLoading && (
        <Container className="px-6 py-4">
          <Text>Chargement…</Text>
        </Container>
      )}
      {isError && (
        <Container className="px-6 py-4">
          <Text className="text-ui-fg-error">Impossible de charger les fonctionnalités.</Text>
        </Container>
      )}

      {Object.entries(groups).map(([group, features]) => (
        <Container key={group} className="divide-y p-0">
          <div className="px-6 py-4">
            <Heading level="h2">{group}</Heading>
          </div>
          {features.map((feature) => (
            <div key={feature.key} className="flex items-center justify-between gap-x-6 px-6 py-4">
              <div className="flex flex-col gap-y-1">
                <div className="flex items-center gap-x-2">
                  <Text weight="plus" size="small">
                    {feature.label}
                  </Text>
                  {feature.key === "maintenance_mode" && feature.enabled && (
                    <Badge color="red" size="2xsmall">
                      Boutique fermée
                    </Badge>
                  )}
                </div>
                <Text size="small" className="text-ui-fg-subtle">
                  {feature.description}
                </Text>
              </div>
              <Switch
                checked={feature.enabled}
                disabled={mutation.isPending}
                onCheckedChange={(enabled) => mutation.mutate({ key: feature.key, enabled })}
                aria-label={feature.label}
              />
            </div>
          ))}
        </Container>
      ))}
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Fonctionnalités",
  icon: AdjustmentsDone,
})

export default FeaturesPage
