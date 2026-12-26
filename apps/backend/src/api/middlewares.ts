import {
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
} from '@medusajs/framework/http'

import { FEATURE_TOGGLE_MODULE } from '../modules/feature-toggle'
import {
  featureForPaymentProvider,
  type FeatureKey,
} from '../modules/feature-toggle/definitions'
import type FeatureToggleModuleService from '../modules/feature-toggle/service'
import { cartLimiter, checkoutLimiter, contactLimiter, loginLimiter, registerLimiter } from './rate-limit'
import {
  ContactSchema,
  CompanySchema,
  CourierSchema,
  DeliveryStatusSchema,
  RemitSchema,
  UpdateCompanySchema,
  UpdateCourierSchema,
  UpdateDeliverySchema,
  UpdateFeatureSchema,
} from './validators'

const features = (req: MedusaRequest): FeatureToggleModuleService =>
  req.scope.resolve(FEATURE_TOGGLE_MODULE)

/**
 * Bloque la requête quand une fonctionnalité est désactivée dans le dashboard.
 * `when` limite le blocage à certaines requêtes (ex. seulement si le corps
 * contient des codes promo).
 */
const requireFeature =
  (key: FeatureKey, message: string, when?: (req: MedusaRequest) => boolean) =>
  async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    if ((when && !when(req)) || (await features(req).isEnabled(key))) {
      return next()
    }
    res.status(403).json({ type: 'not_allowed', message })
  }

/** Un mode de paiement désactivé ne peut pas être choisi, même via l'API. */
const requirePaymentProviderEnabled = async (
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) => {
  const providerId = String((req.body as { provider_id?: string })?.provider_id ?? '')
  const key = featureForPaymentProvider(providerId)
  if (!key || (await features(req).isEnabled(key))) {
    return next()
  }
  res.status(403).json({ type: 'not_allowed', message: 'Ce mode de paiement est désactivé.' })
}

/** Mode maintenance : aucune commande ne peut être finalisée. */
const blockDuringMaintenance = async (
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) => {
  if (!(await features(req).isEnabled('maintenance_mode'))) {
    return next()
  }
  res.status(503).json({ type: 'unavailable', message: 'La boutique est en maintenance.' })
}

const hasPromoCodes = (req: MedusaRequest) =>
  Array.isArray((req.body as { promo_codes?: unknown[] })?.promo_codes) &&
  ((req.body as { promo_codes: unknown[] }).promo_codes.length > 0)

export default defineMiddlewares({
  routes: [
    // The product index declares filterable `status` and `sales_channel_ids`, so
    // the route narrows it to published products in the key's sales channels.
    {
      method: ['POST'],
      matcher: '/store/search',
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },

    // --- Limitation des requêtes (anti force brute / spam) ---
    { method: ['POST'], matcher: '/auth/*/emailpass', middlewares: [loginLimiter] },
    { method: ['POST'], matcher: '/auth/*/emailpass/reset-password', middlewares: [loginLimiter] },
    { method: ['POST'], matcher: '/auth/*/emailpass/update', middlewares: [loginLimiter] },
    { method: ['POST'], matcher: '/auth/customer/emailpass/register', middlewares: [registerLimiter] },
    { method: ['POST'], matcher: '/store/carts/:id/complete', middlewares: [checkoutLimiter] },
    { method: ['POST'], matcher: '/store/carts', middlewares: [cartLimiter] },
    { method: ['POST'], matcher: '/store/contact', middlewares: [contactLimiter, validateAndTransformBody(ContactSchema)] },

    // --- Livraisons (dashboard) ---
    { method: ['POST'], matcher: '/admin/delivery-companies', middlewares: [validateAndTransformBody(CompanySchema)] },
    { method: ['POST'], matcher: '/admin/delivery-companies/:id', middlewares: [validateAndTransformBody(UpdateCompanySchema)] },
    { method: ['POST'], matcher: '/admin/couriers', middlewares: [validateAndTransformBody(CourierSchema)] },
    { method: ['POST'], matcher: '/admin/couriers/:id', middlewares: [validateAndTransformBody(UpdateCourierSchema)] },
    { method: ['POST'], matcher: '/admin/deliveries/:id', middlewares: [validateAndTransformBody(UpdateDeliverySchema)] },
    { method: ['POST'], matcher: '/admin/deliveries/:id/status', middlewares: [validateAndTransformBody(DeliveryStatusSchema)] },
    { method: ['POST'], matcher: '/admin/cod/remit', middlewares: [validateAndTransformBody(RemitSchema)] },

    // --- Fonctionnalités (dashboard) ---
    {
      method: ['POST'],
      matcher: '/admin/features/:key',
      middlewares: [validateAndTransformBody(UpdateFeatureSchema)],
    },
    {
      method: ['POST'],
      matcher: '/store/payment-collections/:id/payment-sessions',
      middlewares: [requirePaymentProviderEnabled],
    },
    {
      method: ['POST'],
      matcher: '/store/carts/:id/complete',
      middlewares: [blockDuringMaintenance],
    },
    {
      method: ['POST'],
      matcher: '/store/carts/:id',
      middlewares: [
        requireFeature('promo_codes', 'Les codes promo sont désactivés.', hasPromoCodes),
      ],
    },
    {
      method: ['POST'],
      matcher: '/store/carts/:id/promotions',
      middlewares: [requireFeature('promo_codes', 'Les codes promo sont désactivés.')],
    },
    {
      method: ['POST'],
      matcher: '/auth/customer/emailpass/register',
      middlewares: [
        requireFeature('customer_accounts', 'Les comptes clients sont désactivés.'),
      ],
    },
    {
      method: ['POST'],
      matcher: '/store/customers',
      middlewares: [
        requireFeature('customer_accounts', 'Les comptes clients sont désactivés.'),
      ],
    },
  ],
})
