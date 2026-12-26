import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

type Bucket = { count: number; resetAt: number }

/**
 * Limiteur de requêtes simple (mémoire du processus, par adresse IP) contre
 * les essais de mots de passe et l'envoi massif de commandes ou d'inscriptions.
 * Suffisant pour un seul serveur ; l'IP réelle vient de Caddy (trust proxy).
 */
export function rateLimit({ windowMs, max, name }: { windowMs: number; max: number; name: string }) {
  const buckets = new Map<string, Bucket>()

  // Nettoyage régulier des compteurs expirés.
  setInterval(() => {
    const now = Date.now()
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key)
    }
  }, windowMs).unref()

  return (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    if (process.env.RATE_LIMIT_DISABLED === "true") {
      return next()
    }
    const key = req.ip ?? req.socket.remoteAddress ?? "unknown"
    const now = Date.now()
    const bucket = buckets.get(key)

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs })
      return next()
    }
    bucket.count += 1
    if (bucket.count > max) {
      const retryAfter = Math.ceil((bucket.resetAt - now) / 1000)
      res.setHeader("Retry-After", String(retryAfter))
      return res.status(429).json({
        type: "too_many_requests",
        message: `Trop de tentatives (${name}). Réessayez dans ${Math.ceil(retryAfter / 60)} minute(s).`,
      })
    }
    return next()
  }
}

const MINUTE = 60_000

/** Connexion / réinitialisation de mot de passe (clientes et admins). */
export const loginLimiter = rateLimit({ name: "connexion", windowMs: 15 * MINUTE, max: 10 })
/** Création de compte cliente. */
export const registerLimiter = rateLimit({ name: "inscription", windowMs: 60 * MINUTE, max: 5 })
/** Validation de commande. */
export const checkoutLimiter = rateLimit({ name: "commande", windowMs: 10 * MINUTE, max: 10 })
/** Création de panier (robots). */
export const cartLimiter = rateLimit({ name: "panier", windowMs: 10 * MINUTE, max: 60 })
/** Formulaire de contact (spam). */
export const contactLimiter = rateLimit({ name: "contact", windowMs: 60 * MINUTE, max: 5 })
