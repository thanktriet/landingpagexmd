#!/usr/bin/env bash
# Backup thư mục uploads hằng tuần, giữ 4 tuần.
# Cron: 0 3 * * 0 /home/deploy/landing-nt/scripts/backup-uploads.sh
set -euo pipefail

SRC=/var/www/uploads
DEST=/home/deploy/backups
mkdir -p "$DEST"

stamp=$(date +%F)
file="$DEST/uploads-$stamp.tar.gz"
echo "Tar $SRC -> $file"
tar -czf "$file" -C "$(dirname "$SRC")" "$(basename "$SRC")"

find "$DEST" -name 'uploads-*.tar.gz' -mtime +28 -delete
echo "OK"
