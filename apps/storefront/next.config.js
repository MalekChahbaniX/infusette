const path = require("path")
const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

/** Hôtes autorisés pour les images (API publique et stockage S3 éventuel), lus au build. */
const hostOf = (url) => {
  try {
    return url ? new URL(url) : null
  } catch {
    return null
  }
}
const imageHosts = [process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL, process.env.NEXT_PUBLIC_IMAGE_URL]
  .map(hostOf)
  .filter(Boolean)
  .map((u) => ({ protocol: u.protocol.replace(":", ""), hostname: u.hostname }))

/**
 * En-têtes de sécurité appliqués à toutes les pages.
 * La CSP autorise les scripts inline de Next.js ; à élargir pour Konnect / Flouci
 * (phase 5) si leurs pages de paiement doivent être intégrées.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(process.env.NODE_ENV === "production"
    ? [
        {
          key: "Content-Security-Policy",
          value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob: https:",
            "font-src 'self' data:",
            "connect-src 'self'",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "object-src 'none'",
          ].join("; "),
        },
      ]
    : []),
]

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  // Image Docker légère : serveur Node autonome (.next/standalone).
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../../"),
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/:path*",
        headers: [{ key: "Link", value: '</.well-known/ucp>; rel="ucp"' }],
      },
      {
        source: "/:countryCode/products/:handle",
        headers: [{ key: "Vary", value: "Accept" }],
      },
    ]
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/:countryCode/products/:handle([^/.]+).md",
          destination: "/:countryCode/products/:handle/markdown",
        },
        {
          source: "/:countryCode/products/:handle([^/.]+)",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/:countryCode/products/:handle/markdown",
        },
      ],
    }
  },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // Optimised images (WebP/AVIF, resized): product mockups are several MB
    // (webp seul sur un petit serveur : AVIF demande beaucoup de CPU)
    formats:
      process.env.NEXT_PUBLIC_IMAGE_FORMATS === "webp"
        ? ["image/webp"]
        : ["image/avif", "image/webp"],
    // Adresses privées autorisées : en dev (localhost) et en production, où le
    // domaine de l'API est résolu vers Caddy sur le réseau Docker interne.
    // Le risque SSRF reste limité car seuls les hôtes ci-dessous sont acceptés.
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      ...(process.env.NODE_ENV !== "production" ? [{ protocol: "http", hostname: "localhost" }] : []),
      { protocol: "https", hostname: "*.s3.*.amazonaws.com" },
      { protocol: "https", hostname: "*.s3.amazonaws.com" },
      ...imageHosts,
    ],
  },
}

module.exports = nextConfig
