#!/bin/sh
# Restaurer une sauvegarde (ATTENTION : remplace la base actuelle).
#   sh deploy/restore.sh deploy/backups/infusette-db-AAAA-MM-JJ_HHMM.dump [deploy/backups/infusette-uploads-….tar.gz]
set -eu
DB_DUMP=${1:?Usage : restore.sh <fichier .dump> [fichier uploads .tar.gz]}
UPLOADS=${2:-}
COMPOSE="docker compose -f docker-compose.prod.yml --env-file deploy/.env"

printf "Remplacer la base de production par %s ? Tapez OUI : " "$DB_DUMP"
read -r answer
[ "$answer" = "OUI" ] || { echo "Annulé."; exit 1; }

$COMPOSE stop backend storefront
$COMPOSE exec -T postgres pg_restore -U infusette -d infusette --clean --if-exists --no-owner < "$DB_DUMP"
if [ -n "$UPLOADS" ]; then
  $COMPOSE run --rm -T -v "$(pwd)/$(dirname "$UPLOADS"):/restore:ro" --entrypoint sh backend \
    -c "tar -xzf /restore/$(basename "$UPLOADS") -C /app/apps/backend/.medusa/server/static"
fi
$COMPOSE start backend storefront
echo "Restauration terminée."
