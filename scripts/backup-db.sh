#!/usr/bin/env bash
# Backup PostgreSQL DB hằng ngày, giữ 14 ngày.
# Cron: 0 2 * * * /home/deploy/landing-nt/scripts/backup-db.sh
set -euo pipefail

# Đọc DATABASE_URL từ .env
if [ -f "$(dirname "$0")/../.env" ]; then
  # shellcheck disable=SC2046
  export $(grep -v '^#' "$(dirname "$0")/../.env" | xargs -d '\n')
fi

DEST=/home/deploy/backups
mkdir -p "$DEST"

# DATABASE_URL=postgresql://user:pass@host:port/db?schema=public
url="${DATABASE_URL:?DATABASE_URL chưa set}"

stamp=$(date +%F)
file="$DEST/db-$stamp.sql.gz"
echo "Dump -> $file"

# pg_dump đọc thẳng connection string
pg_dump --no-owner --no-acl --clean --if-exists "$url" | gzip > "$file"

# Xoá file cũ hơn 14 ngày
find "$DEST" -name 'db-*.sql.gz' -mtime +14 -delete
echo "OK"
