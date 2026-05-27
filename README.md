# Landing page VinFast Nam Thắng

Web động cho đại lý VinFast Nam Thắng, build trên Next.js 15 + Prisma + PostgreSQL.

## Yêu cầu

- Node.js 20 LTS
- PostgreSQL 14+
- (Tùy chọn) PM2, Nginx khi deploy VPS

## Chạy local

```bash
cp .env.example .env
# Chỉnh DATABASE_URL, SEED_ADMIN_*, SMTP_*, TELEGRAM_BOT_TOKEN

npm install
npx prisma migrate dev
npm run seed
npm run dev
```

Mở `http://localhost:3000` cho trang công khai, `http://localhost:3000/admin/login` cho trang quản trị.

## Build production

```bash
npm run build
npm start
```

## Cấu trúc

- `app/(public)` — trang công khai
- `app/admin` — trang quản trị
- `app/api` — route handlers
- `components/` — UI tái sử dụng
- `lib/` — prisma, auth, mailer, telegram, utils
- `prisma/` — schema + migrations
- `scripts/seed.ts` — seed dữ liệu khởi tạo

## Deploy

Xem `docs/DEPLOY.md`.
