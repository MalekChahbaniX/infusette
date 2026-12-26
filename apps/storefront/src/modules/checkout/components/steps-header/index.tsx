import { getI18n } from "@lib/i18n/server"
import { clx } from "@modules/common/components/ui"

export type CheckoutStep = "address" | "delivery" | "review"

const ORDER: CheckoutStep[] = ["address", "delivery", "review"]

export default async function StepsHeader({ current }: { current: CheckoutStep }) {
  const { t } = await getI18n()
  const currentIndex = ORDER.indexOf(current)

  return (
    <ol className="flex items-center gap-x-2 small:gap-x-4 text-xs small:text-sm mb-8">
      {ORDER.map((step, index) => (
        <li key={step} className="flex items-center gap-x-2 small:gap-x-4">
          <span
            className={clx(
              "flex items-center gap-x-2",
              index <= currentIndex ? "text-canari font-semibold" : "text-nuit/40"
            )}
            aria-current={index === currentIndex ? "step" : undefined}
          >
            <span
              className={clx(
                "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                index < currentIndex && "bg-sauge text-nuit",
                index === currentIndex && "bg-canari text-creme",
                index > currentIndex && "border border-nuit/20"
              )}
            >
              {index < currentIndex ? "✓" : index + 1}
            </span>
            {t.checkout.steps[step]}
          </span>
          {index < ORDER.length - 1 && <span className="h-px w-4 small:w-10 bg-nuit/15" aria-hidden />}
        </li>
      ))}
    </ol>
  )
}
