# Image de production du storefront Next.js (mode standalone).
# Les variables NEXT_PUBLIC_* sont figées au build ; la clé publique et
# l'adresse interne du backend sont lues au démarrage (MEDUSA_*).
FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false NPM_CONFIG_FUND=false NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
RUN npm ci --workspace @infusette/storefront --include-workspace-root

FROM deps AS build
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_IMAGE_URL=""
ARG NEXT_PUBLIC_IMAGE_FORMATS=""
ARG NEXT_PUBLIC_DEFAULT_REGION=tn
ARG NEXT_PUBLIC_FACEBOOK_URL=""
ARG NEXT_PUBLIC_INSTAGRAM_URL=""
ENV NODE_ENV=production \
    SKIP_ENV_CHECK=true \
    NEXT_PUBLIC_MEDUSA_BACKEND_URL=$NEXT_PUBLIC_MEDUSA_BACKEND_URL \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_IMAGE_URL=$NEXT_PUBLIC_IMAGE_URL \
    NEXT_PUBLIC_IMAGE_FORMATS=$NEXT_PUBLIC_IMAGE_FORMATS \
    NEXT_PUBLIC_DEFAULT_REGION=$NEXT_PUBLIC_DEFAULT_REGION \
    NEXT_PUBLIC_FACEBOOK_URL=$NEXT_PUBLIC_FACEBOOK_URL \
    NEXT_PUBLIC_INSTAGRAM_URL=$NEXT_PUBLIC_INSTAGRAM_URL
# Couleurs de la charte (tailwind.config.js) partagées à la racine du dépôt
COPY brand brand
COPY apps/storefront apps/storefront
WORKDIR /app/apps/storefront
RUN npx next build

FROM base AS runner
ENV NODE_ENV=production PORT=8000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/apps/storefront/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/storefront/.next/static ./apps/storefront/.next/static
COPY --from=build --chown=node:node /app/apps/storefront/public ./apps/storefront/public
USER node
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:8000/').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["node", "apps/storefront/server.js"]
