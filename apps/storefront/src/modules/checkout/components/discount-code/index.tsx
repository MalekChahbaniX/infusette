"use client"

import { HttpTypes } from "@medusajs/types"
import React, { useState, useTransition } from "react"

import { applyPromotions } from "@lib/data/cart"
import { useFeatures, useI18n } from "@lib/i18n/client"

/** Codes promo (gérés dans le dashboard : Promotions). */
const DiscountCode = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const { t } = useI18n()
  const [isOpen, setIsOpen] = useState(false)
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()
  const features = useFeatures()
  const codes = (cart.promotions ?? []).map((p) => p.code).filter((c): c is string => !!c)

  const apply = (next: string[]) => {
    const adding = next.length > codes.length
    startTransition(async () => {
      setError("")
      try {
        await applyPromotions(next)
        setCode("")
      } catch {
        // En ajout, l'échec vient presque toujours d'un code inconnu ou expiré.
        setError(adding ? t.cart.promoInvalid : t.checkout.errors.generic)
      }
    })
  }

  if (features.promo_codes === false) return null

  return (
    <div className="flex flex-col gap-y-3 text-sm">
      {codes.map((c) => (
        <div key={c} className="flex items-center justify-between rounded-xl bg-sauge-20 px-3 py-2 text-canari">
          <span>
            {t.cart.promoApplied} : <strong>{c}</strong>
          </span>
          <button type="button" onClick={() => apply(codes.filter((x) => x !== c))} className="underline" disabled={isPending} data-testid="remove-discount-button">
            {t.cart.promoRemove}
          </button>
        </div>
      ))}
      <button type="button" onClick={() => setIsOpen(!isOpen)} className="self-start font-medium text-canari underline-offset-4 hover:underline" data-testid="add-discount-button">
        {t.cart.promoAdd}
      </button>
      {isOpen && (
        <form
          className="flex gap-2"
          onSubmit={(event: React.FormEvent) => {
            event.preventDefault()
            if (code.trim()) apply([...codes, code.trim()])
          }}
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t.cart.promoPlaceholder}
            className="h-10 flex-1 rounded-full border border-canari/20 bg-white px-4 outline-none focus:border-canari"
            data-testid="discount-input"
          />
          <button type="submit" disabled={isPending} className="h-10 rounded-full bg-canari px-5 font-semibold text-creme disabled:opacity-60" data-testid="discount-apply-button">
            {t.cart.promoApply}
          </button>
        </form>
      )}
      {error && <p className="text-pack-selfcare">{error}</p>}
    </div>
  )
}

export default DiscountCode
