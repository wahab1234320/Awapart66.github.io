#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"
back=/opt/awapart66/backend
file="$back/src/server.js"
[[ $(sha256sum "$file" | cut -d' ' -f1) == "b143c13496526cec6c3491065c5201c7339b14d9f9c3b65a59a31fceccaea0c7" ]] || { echo 'STOP: source produksi berbeda dari V541.1'; exit 1; }
backup=/var/backups/awapart66/v542-$(date +%Y%m%d-%H%M%S)
mkdir -p "$backup"; chmod 700 "$backup"; cp -a "$file" "$backup/server.js"
rebuild(){ (cd "$back"; docker compose -f docker-compose.yml -f compose.fcm.yml up -d --build --no-deps api); }
trap 'cp -a "$backup/server.js" "$file"; rebuild' ERR
cat server.js > "$file"; rebuild
trap - ERR
echo "Backup: $backup. Uji FCM sebelum rilis."
