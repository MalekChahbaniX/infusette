# Image de production du backend Medusa (API + dashboard /app).
# Construite depuis la racine du dépôt : docker compose -f docker-compose.prod.yml build backend
FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false NPM_CONFIG_FUND=false

# 1. Dépendances (toutes, pour compiler le backend et le dashboard)
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
RUN npm ci --workspace @infusette/backend --include-workspace-root

# 2. Compilation : .medusa/server (JS) + dashboard
FROM deps AS build
COPY apps/backend apps/backend
WORKDIR /app/apps/backend
ENV NODE_ENV=production SKIP_ENV_CHECK=true
RUN npx medusa build

# 3. Image finale : dépendances de production seulement
FROM base AS runner
ENV NODE_ENV=production
COPY package.json package-lock.json .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
RUN npm ci --omit=dev --workspace @infusette/backend && npm cache clean --force
COPY --from=build /app/apps/backend/.medusa/server /app/apps/backend/.medusa/server
# Images des produits de départ ; les envois du dashboard vont dans le volume monté ici
COPY apps/backend/static /app/apps/backend/.medusa/server/static
COPY apps/backend/render /app/apps/backend/render
COPY apps/backend/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh \
  && chown -R node:node /app/apps/backend/.medusa/server
WORKDIR /app/apps/backend/.medusa/server
USER node
EXPOSE 9000
HEALTHCHECK --interval=30s --timeout=5s --start-period=120s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:9000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["/app/node_modules/.bin/medusa", "start"]
