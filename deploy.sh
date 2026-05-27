#!/usr/bin/env bash
# Cập nhật code và reload zero-downtime.
# Chạy bằng user `deploy`, KHÔNG chạy root.
set -euo pipefail

cd "$(dirname "$0")"

echo "[1/5] Pull source..."
git pull --ff-only

echo "[2/5] Cài dependencies..."
npm ci --omit=optional

echo "[3/5] Migrate DB..."
npx prisma migrate deploy

echo "[4/5] Build..."
npm run build

echo "[5/5] Reload PM2..."
pm2 reload ecosystem.config.js --update-env

echo "Deploy xong: $(date)"
