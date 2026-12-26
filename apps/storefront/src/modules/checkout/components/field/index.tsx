import { clx } from "@modules/common/components/ui"
import React from "react"

type FieldProps = {
  label: string
  name: string
  hint?: string
  required?: boolean
  className?: string
  children?: React.ReactNode
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">

export const fieldClass =
  "h-12 w-full rounded-xl border border-canari/20 bg-white px-4 text-sm text-nuit outline-none transition focus:border-canari focus:ring-2 focus:ring-canari/20"

/** Champ de formulaire du checkout (libellé au-dessus, aide en dessous). */
export default function Field({
  label,
  name,
  hint,
  required,
  className,
  children,
  ...inputProps
}: FieldProps) {
  const id = `field-${name}`
  return (
    <div className={clx("flex flex-col gap-y-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-nuit">
        {label}
        {required && <span className="text-pack-selfcare"> *</span>}
      </label>
      {children ?? (
        <input id={id} name={name} required={required} className={fieldClass} {...inputProps} />
      )}
      {hint && <p className="text-xs text-nuit/55">{hint}</p>}
    </div>
  )
}
