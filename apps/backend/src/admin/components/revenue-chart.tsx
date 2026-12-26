import { useEffect, useRef, useState } from "react"

import { useChartColor } from "../lib/brand"

export type Point = { date: string; revenue: number; orders: number }

const HEIGHT = 220
const PAD = { top: 12, right: 8, bottom: 28, left: 64 }

/** Graduations « rondes » pour l'axe vertical (0 inclus). */
const niceTicks = (max: number, count = 4) => {
  if (max <= 0) return [0]
  const raw = max / count
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step)
}

const label = (date: string, monthly: boolean) =>
  monthly
    ? new Date(`${date}-01T12:00:00`).toLocaleDateString("fr-FR", { month: "short", year: "2-digit" })
    : new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })

/**
 * Chiffre d'affaires par jour (ou par mois) : barres fines, une seule série
 * (pas de légende, le titre la nomme), infobulle au survol.
 */
export const RevenueChart = ({
  data,
  monthly,
  format,
}: {
  data: Point[]
  monthly: boolean
  format: (n: number) => string
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(720)
  const [hover, setHover] = useState<number | null>(null)
  const color = useChartColor()

  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(320, entry.contentRect.width)))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const max = Math.max(0, ...data.map((d) => d.revenue))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1] || 1
  const plotW = width - PAD.left - PAD.right
  const plotH = HEIGHT - PAD.top - PAD.bottom
  const slot = plotW / Math.max(1, data.length)
  const gap = 2
  const barW = Math.max(2, Math.min(28, slot - gap))
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(plotW / 70))))
  const active = hover !== null ? data[hover] : null

  return (
    <div ref={ref} className="relative w-full">
      <svg width={width} height={HEIGHT} role="img" aria-label="Chiffre d'affaires par période">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="stroke-ui-border-base" strokeWidth={1} />
            <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ui-fg-muted text-[11px]">
              {format(t).replace(/,000\s/, " ")}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = PAD.left + i * slot + (slot - barW) / 2
          const h = Math.max(0, y(0) - y(d.revenue))
          const r = Math.min(4, barW / 2, h)
          return (
            <g key={d.date}>
              {h > 0 && (
                <path
                  d={`M${x},${y(0)} V${y(0) - h + r} Q${x},${y(0) - h} ${x + r},${y(0) - h} H${x + barW - r} Q${x + barW},${y(0) - h} ${x + barW},${y(0) - h + r} V${y(0)} Z`}
                  fill={color}
                  fillOpacity={hover === null || hover === i ? 1 : 0.4}
                />
              )}
              {/* Zone de survol plus large que la barre */}
              <rect
                x={PAD.left + i * slot}
                y={PAD.top}
                width={slot}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
              {i % labelEvery === 0 && (
                <text x={x + barW / 2} y={HEIGHT - 8} textAnchor="middle" className="fill-ui-fg-muted text-[11px]">
                  {label(d.date, monthly)}
                </text>
              )}
            </g>
          )
        })}
        <line x1={PAD.left} x2={width - PAD.right} y1={y(0)} y2={y(0)} className="stroke-ui-border-strong" strokeWidth={1} />
      </svg>
      {active && hover !== null && (
        <div
          className="bg-ui-bg-base shadow-elevation-tooltip pointer-events-none absolute z-10 rounded-md px-3 py-2 text-xs"
          style={{
            left: Math.min(width - 170, Math.max(0, PAD.left + hover * slot + slot / 2 - 80)),
            top: 0,
          }}
        >
          <div className="text-ui-fg-subtle">{label(active.date, monthly)}</div>
          <div className="text-ui-fg-base font-medium">{format(active.revenue)}</div>
          <div className="text-ui-fg-subtle">
            {active.orders} commande{active.orders > 1 ? "s" : ""}
          </div>
        </div>
      )}
    </div>
  )
}
