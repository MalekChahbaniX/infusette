#!/bin/sh
# Démarrage du backend en production : migrations (idempotentes) puis serveur.
set -e
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "Infusette : migrations de la base…"
  /app/node_modules/.bin/medusa db:migrate
fi
exec "$@"
