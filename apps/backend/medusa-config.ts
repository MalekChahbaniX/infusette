import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const REDIS_URL = process.env.REDIS_URL
const IS_PRODUCTION = process.env.NODE_ENV === 'production'
/** Adresse publique de l'API (ex. https://api.infusette.tn) : liens des images envoyées. */
const BACKEND_URL = (process.env.MEDUSA_BACKEND_URL || 'http://localhost:9000').replace(/\/$/, '')

// En production, refuser de démarrer avec des secrets absents ou trop faibles.
// (ignoré pendant la construction de l'image Docker : les secrets arrivent au démarrage)
if (IS_PRODUCTION && process.env.SKIP_ENV_CHECK !== 'true') {
  for (const key of ['DATABASE_URL', 'JWT_SECRET', 'COOKIE_SECRET', 'STORE_CORS', 'ADMIN_CORS', 'AUTH_CORS']) {
    if (!process.env[key]) {
      throw new Error(`Variable d'environnement manquante en production : ${key}`)
    }
  }
  for (const key of ['JWT_SECRET', 'COOKIE_SECRET']) {
    if ((process.env[key] ?? '').length < 32 || process.env[key] === 'supersecret') {
      throw new Error(`${key} doit faire au moins 32 caractères aléatoires en production`)
    }
  }
}

/**
 * Stockage des images envoyées depuis le dashboard :
 * - S3 (ou compatible) si S3_BUCKET est défini ;
 * - sinon le dossier `static/` du serveur (volume Docker en production).
 */
const FILE_MODULE = {
  resolve: '@medusajs/medusa/file',
  options: {
    providers: [
      process.env.S3_BUCKET
        ? {
            resolve: '@medusajs/medusa/file-s3',
            id: 's3',
            options: {
              file_url: process.env.S3_FILE_URL,
              access_key_id: process.env.S3_ACCESS_KEY_ID,
              secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
              region: process.env.S3_REGION,
              bucket: process.env.S3_BUCKET,
              endpoint: process.env.S3_ENDPOINT || undefined,
              prefix: process.env.S3_PREFIX || undefined,
            },
          }
        : {
            resolve: '@medusajs/medusa/file-local',
            id: 'local',
            options: { backend_url: `${BACKEND_URL}/static` },
          },
    ],
  },
}

/**
 * Modules Infusette, toujours chargés :
 * - paiement à la livraison (`pp_cod_cod`) ; Konnect / Flouci s'ajouteront ici (phase 5) ;
 * - fonctionnalités on/off ;
 * - livraisons (sociétés, livreurs, encaissements) ;
 * - emails par SMTP (sans SMTP_HOST, les emails sont enregistrés dans `.emails/`).
 */
const INFUSETTE_MODULES = [
  FILE_MODULE,
  // Interrupteurs on/off (page « Fonctionnalités » du dashboard)
  { resolve: './src/modules/feature-toggle' },
  // Sociétés de livraison, livreurs, livraisons et encaissements
  { resolve: './src/modules/delivery' },
  {
    resolve: '@medusajs/medusa/payment',
    options: {
      providers: [
        { resolve: './src/modules/payment-cod', id: 'cod' },
      ],
    },
  },
  {
    resolve: '@medusajs/medusa/notification',
    options: {
      providers: [
        {
          resolve: './src/modules/notification-smtp',
          id: 'smtp',
          options: {
            channels: ['email'],
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined,
            secure: process.env.SMTP_SECURE === 'true',
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
            from: process.env.EMAIL_FROM || 'Infusette <commandes@infusette.tn>',
          },
        },
      ],
    },
  },
]

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Postgres du même serveur (réseau Docker interne) : pas de TLS. Mettre
    // DATABASE_SSL=true pour une base gérée à distance (ex. AWS RDS).
    // DATABASE_CONNECT_TIMEOUT_MS : délai de connexion (5 s par défaut), à allonger
    // sur un très petit serveur dont le processeur est saturé au démarrage.
    databaseDriverOptions: {
      connection: {
        ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
      },
      connectionTimeoutMillis: Number(process.env.DATABASE_CONNECT_TIMEOUT_MS) || 5000,
    },
    redisUrl: REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
    // Cookies de session du dashboard : HTTPS uniquement en production.
    cookieOptions: {
      secure: IS_PRODUCTION,
      sameSite: 'lax',
      httpOnly: true,
    },
    // « shared » : API et tâches de fond dans le même processus (un seul serveur).
    workerMode: (process.env.MEDUSA_WORKER_MODE as 'shared' | 'worker' | 'server') || 'shared',
  },
  admin: {
    // Dashboard servi par le backend sur /app (même domaine que l'API).
    disable: process.env.ADMIN_DISABLED === 'true',
    backendUrl: process.env.MEDUSA_BACKEND_URL || '/',
  },
  // Redis-backed infrastructure (events, workflows, cache, locks) when REDIS_URL is set;
  // without it Medusa falls back to its in-memory modules.
  modules: [
    ...INFUSETTE_MODULES,
    ...(REDIS_URL
    ? [
        {
          resolve: '@medusajs/medusa/event-bus-redis',
          options: { redisUrl: REDIS_URL },
        },
        {
          resolve: '@medusajs/medusa/workflow-engine-redis',
          options: { redis: { redisUrl: REDIS_URL } },
        },
        {
          resolve: '@medusajs/medusa/caching',
          options: {
            providers: [
              {
                resolve: '@medusajs/medusa/caching-redis',
                id: 'caching-redis',
                is_default: true,
                options: { redisUrl: REDIS_URL },
              },
            ],
          },
        },
        {
          resolve: '@medusajs/medusa/locking',
          options: {
            providers: [
              {
                resolve: '@medusajs/medusa/locking-redis',
                id: 'locking-redis',
                is_default: true,
                options: { redisUrl: REDIS_URL },
              },
            ],
          },
        },
      ]
    : []),
  ],
})
