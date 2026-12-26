#!/bin/sh
# Sauvegarde quotidienne de la base et des images envoyées (service « backup »).
# Lancer une sauvegarde tout de suite : docker compose ... exec backup sh /backup.sh now
set -eu

run_backup() {
  stamp=$(date +%Y-%m-%d_%H%M)
  echo "[backup] $stamp : base de données…"
  pg_dump --format=custom --no-owner --file="/backups/infusette-db-$stamp.dump.tmp"
  mv "/backups/infusette-db-$stamp.dump.tmp" "/backups/infusette-db-$stamp.dump"
  echo "[backup] $stamp : images…"
  tar -czf "/backups/infusette-uploads-$stamp.tar.gz" -C /uploads .
  find /backups -name 'infusette-*' -mtime "+${BACKUP_RETENTION_DAYS}" -delete
  echo "[backup] terminé ($(du -sh /backups | cut -f1) au total)"
}

if [ "${1:-}" = "now" ]; then
  run_backup
  exit 0
fi

while true; do
  # Attendre la prochaine occurrence de BACKUP_HOUR:00 (heure de Tunis)
  now=$(date +%s)
  target=$(date -d "$(date +%Y-%m-%d) ${BACKUP_HOUR}:00:00" +%s 2>/dev/null || echo $((now + 86400)))
  [ "$target" -le "$now" ] && target=$((target + 86400))
  sleep $((target - now))
  run_backup || echo "[backup] ÉCHEC de la sauvegarde"
done
