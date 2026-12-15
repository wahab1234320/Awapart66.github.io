#!/usr/bin/env bash
set -euo pipefail
umask 077
cd /opt/awapart66/backend
backup_root=/var/backups/awapart66
install -d -m 700 "$backup_root"
dest=$(mktemp -d "$backup_root/backup-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")
docker inspect --format '{{.Image}}' backend-api-1 > "$dest/api-image.txt"
docker inspect --format '{{index .Config.Labels "com.docker.compose.project.config_files"}}' backend-api-1 > "$dest/compose-files.txt"
docker exec backend-db-1 sh -ec 'pg_dump -Fc -U "$POSTGRES_USER" "${POSTGRES_DB:-$POSTGRES_USER}"' > "$dest/database.dump"
test -s "$dest/database.dump"
docker exec -i backend-db-1 pg_restore --list < "$dest/database.dump" > "$dest/database-toc.txt"
tar -czf "$dest/compose.tar.gz" docker-compose.yml compose.fcm.yml compose.r35.yml compose.ecosystem-v2.yml compose.v236.yml compose.v243.yml
(cd "$dest"; sha256sum api-image.txt compose-files.txt database.dump database-toc.txt compose.tar.gz > SHA256SUMS; sha256sum -c SHA256SUMS)
touch "$dest/BACKUP_COMPLETE"
printf 'Backup complete: %s\n' "$dest"
