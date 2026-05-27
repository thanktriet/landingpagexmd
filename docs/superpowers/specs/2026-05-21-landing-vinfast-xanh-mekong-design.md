# Landing page VinFast Xanh Mekong — Design Spec

**Ngày:** 2026-05-21
**Tham chiếu:** vinfastxanhmekong.vn (clone cùng đại lý)
**Stack:** Next.js 15 + TypeScript + Tailwind + Prisma + MySQL + NextAuth (Auth.js)
**Deploy:** VPS Linux đã có sẵn

---

## 1. Mục tiêu & phạm vi

Xây dựng lại landing page cho đại lý VinFast Xanh Mekong với cùng nội dung (12 mẫu xe, banner, thông tin liên hệ) như trang gốc, nhưng dạng web động có:

- Trang công khai SSR/ISR cho SEO.
- Trang admin (1 tài khoản) tự cập nhật xe, danh mục, banner, tin tức, leads, thiết lập chung.
- Form liên hệ/lái thử lưu DB + thông báo qua email và Telegram.
- Triển khai trên VPS bằng Nginx + PM2 + MySQL + Let's Encrypt.

**Ngoài phạm vi (MVP):**
- Thanh toán online, đặt cọc.
- Đa ngôn ngữ (tiếng Anh).
- Phân quyền nhiều vai trò (chỉ 1 admin).
- Đồng bộ Zalo Official Account (dùng Telegram thay thế).
- Comment/đánh giá người dùng.

---

## 2. Kiến trúc tổng thể

**Một dự án Next.js 15 (App Router)** chứa cả 3 phần: public site, admin, API.

| Lớp | Công nghệ |
|-----|-----------|
| UI | Next.js App Router + Tailwind CSS + shadcn/ui + lucide-react |
| Auth | NextAuth v5 (Auth.js) — Credentials provider, bcrypt cost 12 |
| ORM | Prisma 5 + MySQL 8 |
| Validation | Zod ở mọi route handler |
| Upload | Next FormData → `sharp` resize → `/var/www/uploads/<year>/<month>/` |
| Mail | Nodemailer (SMTP) |
| Notify | Telegram Bot API |
| Rich text | TipTap |
| Carousel | Embla Carousel |
| Toast | sonner |
| Test | vitest (unit) + playwright (E2E) |
| Logger | pino → stdout, PM2 thu log |
| Process | PM2 fork mode (1 instance) — đại lý nhỏ không cần cluster, tránh phải dựng Redis cho rate-limit & ISR cache chia sẻ |
| Web server | Nginx reverse proxy + serve `/uploads` static |
| SSL | Let's Encrypt (certbot) |

**Cấu trúc thư mục:**

```
/
├── app/
│   ├── (public)/         # Trang công khai
│   ├── admin/            # Trang admin
│   ├── api/              # Route handlers
│   └── layout.tsx
├── components/
│   ├── ui/               # shadcn/ui copy vào
│   └── ...
├── lib/                  # prisma, auth, mailer, telegram, uploader, ratelimit
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/               # Asset tĩnh (logo, favicon)
├── scripts/
│   └── seed.ts           # Seed 12 xe + setting + admin
├── tests/
│   ├── unit/
│   └── e2e/
├── ecosystem.config.js   # PM2
├── deploy.sh             # Script cập nhật
├── .env.example
└── README.md
```

---

## 3. Mô hình dữ liệu (Prisma schema)

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String              // bcrypt hash
  name      String
  createdAt DateTime @default(now())
}

model Category {
  id       String     @id @default(cuid())
  slug     String     @unique  // "noi-bat", "ban-chay", "moi"
  name     String
  order    Int        @default(0)
  vehicles VehicleCategory[]
}

model Vehicle {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  price       BigInt                    // VNĐ
  priceRent   BigInt?                   // Giá thuê pin (nullable)
  rangeKm     Int
  topSpeed    Int
  battery     String                    // text vì format đa dạng (LFP, Lithium...)
  description String   @db.Text
  thumbnail   String                    // path ảnh chính
  images      VehicleImage[]
  categories  VehicleCategory[]
  active      Boolean  @default(true)
  order       Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model VehicleImage {
  id        String  @id @default(cuid())
  vehicleId String
  url       String
  alt       String  @default("")
  order     Int     @default(0)
  vehicle   Vehicle @relation(fields: [vehicleId], references: [id], onDelete: Cascade)
}

model VehicleCategory {
  vehicleId  String
  categoryId String
  vehicle    Vehicle  @relation(fields: [vehicleId], references: [id], onDelete: Cascade)
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  @@id([vehicleId, categoryId])
}

model Banner {
  id          String   @id @default(cuid())
  title       String
  image       String                  // ảnh desktop
  imageMobile String?
  ctaText     String?
  ctaUrl      String?
  position    String                  // "hero" | "promo"
  active      Boolean  @default(true)
  order       Int      @default(0)
  startAt     DateTime?
  endAt       DateTime?
  createdAt   DateTime @default(now())
}

model Post {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  excerpt     String   @db.Text
  content     String   @db.LongText   // rich text HTML
  thumbnail   String
  published   Boolean  @default(false)
  publishedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Lead {
  id        String   @id @default(cuid())
  name      String
  phone     String
  email     String?
  message   String?  @db.Text
  vehicleId String?              // loose reference (KHÔNG khoá ngoại) để xoá xe không xoá lead
  vehicleName String?            // snapshot tên xe lúc gửi, dùng khi xe bị xoá/đổi tên
  source    String   @default("contact") // "contact" | "test-drive"
  status    String   @default("new")     // "new" | "contacted" | "closed"
  note      String?  @db.Text
  createdAt DateTime @default(now())
  @@index([status, createdAt])
}

model Setting {
  key   String @id   // "hotline", "address", "zalo_url", "telegram_chat_id", "seo_title", ...
  value String @db.Text
}
```

**Lựa chọn thiết kế:**
- `Setting` key-value đơn để admin có 1 form chung sửa tất cả, không cần migration khi thêm trường.
- `Category` tách bảng riêng (không enum) để admin tự thêm/đổi tên/đổi thứ tự.
- `Lead.status` để theo dõi đã liên hệ.
- `Vehicle.thumbnail` lưu trực tiếp để query danh sách nhanh, không phải join `VehicleImage`.
- Soft delete bằng `active` flag, tránh mất lịch sử leads gắn với xe đã ẩn.
- `BigInt` cho giá để tránh tràn (tiền VNĐ có thể vượt 2^31).

**Setting keys cần khởi tạo:**
`hotline`, `address`, `working_hours`, `email`, `zalo_url`, `facebook_url`, `youtube_url`, `tiktok_url`, `map_embed`, `seo_title`, `seo_description`, `seo_og_image`, `tech_features` (JSON), `notify_email`, `telegram_chat_id`, `footer_about`.

---

## 4. Cấu trúc trang & routing

### 4.1 Public site

```
app/(public)/
├── layout.tsx                  // Header + Footer chung, lấy Setting từ DB
├── page.tsx                    // Trang chủ
├── xe/
│   ├── page.tsx                // /xe — danh sách + filter
│   └── [slug]/page.tsx         // /xe/<slug> — chi tiết
├── tin-tuc/
│   ├── page.tsx
│   └── [slug]/page.tsx
├── lien-he/page.tsx
├── gioi-thieu/page.tsx
├── chinh-sach-bao-mat/page.tsx
└── not-found.tsx
```

**Trang chủ — các section** (theo bản gốc):

1. Hero — slider banner (`Banner` position=hero, active=true, trong khoảng startAt-endAt).
2. Featured Products — danh mục `noi-bat`.
3. Best Sellers — danh mục `ban-chay`.
4. New Models — danh mục `moi`.
5. Technology — 3 thẻ tính năng từ `Setting.tech_features` (JSON).
6. Promo banner — `Banner` position=promo (ẩn nếu không có).
7. Contact form — gửi về `/api/leads`.
8. Footer — địa chỉ, hotline, giờ, social từ `Setting`.

### 4.2 Admin

```
app/admin/
├── layout.tsx                  // Sidebar + auth guard
├── login/page.tsx              // NextAuth credentials
├── page.tsx                    // Dashboard: tổng xe / leads mới / leads 7 ngày
├── xe/
│   ├── page.tsx                // List + search + bulk active/inactive
│   ├── new/page.tsx
│   └── [id]/page.tsx
├── danh-muc/page.tsx           // CRUD Category
├── banner/
│   ├── page.tsx
│   └── [id]/page.tsx
├── tin-tuc/
│   ├── page.tsx
│   └── [id]/page.tsx           // TipTap editor
├── leads/
│   ├── page.tsx                // Bảng + filter status + export Excel
│   └── [id]/page.tsx           // Chi tiết, đổi status, ghi chú
├── thiet-lap/page.tsx          // Form chung cho Setting
└── doi-mat-khau/page.tsx
```

### 4.3 Render strategy

| Route | Strategy | Revalidate |
|-------|----------|------------|
| `/` | ISR | 60s + on-demand |
| `/xe` | ISR | 60s + on-demand |
| `/xe/[slug]` | ISR | 5 phút + on-demand |
| `/tin-tuc`, `/tin-tuc/[slug]` | ISR | 5 phút + on-demand |
| `/lien-he`, `/gioi-thieu` | SSG | on-demand khi sửa Setting |
| `/admin/*` | `force-dynamic` | — |

On-demand: admin sửa xe/banner/post/setting → API gọi `revalidatePath` các route liên quan ngay.

### 4.4 Bảo vệ admin

- Middleware Next.js: request `/admin/*` (trừ `/admin/login`) chưa có session → redirect `/admin/login?callbackUrl=...`.
- `/api/admin/*` kiểm `auth()` trong route handler, không có → 401.
- Cookie session HttpOnly + Secure + SameSite=Lax.

### 4.5 SEO

- `generateMetadata` cho từng trang: title, description, OG image từ `Setting` + dữ liệu xe.
- `app/sitemap.ts` tự sinh từ DB (xe + post active).
- `app/robots.ts` chặn `/admin`, cho phép phần còn lại, trỏ đến sitemap.
- JSON-LD `Product` cho trang chi tiết xe, `Organization` cho footer.

---

## 5. API & data flow

### 5.1 Public

```
POST /api/leads        // Form liên hệ / lái thử
```

**Flow `POST /api/leads`:**

1. Validate body bằng Zod:
   - `name` 2–50 ký tự
   - `phone` regex `^(0|\+84)\d{9,10}$`
   - `email` optional, format chuẩn
   - `message` ≤ 1000 ký tự
   - `vehicleId` optional
   - `source` enum `"contact"|"test-drive"`
   - `website` (honeypot)
2. Honeypot: `website` có giá trị → trả 200 giả, không lưu.
3. Rate-limit theo IP: 5 request / 10 phút (in-memory `Map`). Vượt → 429.
4. Lưu `Lead` (status="new").
5. `Promise.allSettled`:
   - Email tới `Setting.notify_email` qua Nodemailer.
   - Telegram tới `Setting.telegram_chat_id` qua Bot API.
   - Một kênh fail → log lỗi, không ảnh hưởng response.
6. Trả `{ ok: true }`. Frontend toast cảm ơn + reset form.

### 5.2 Admin

```
POST   /api/admin/upload
DELETE /api/admin/upload?path=...

GET    /api/admin/vehicles                  // search, page, pageSize, category
POST   /api/admin/vehicles
GET    /api/admin/vehicles/[id]
PATCH  /api/admin/vehicles/[id]
DELETE /api/admin/vehicles/[id]             // soft delete

GET/POST/PATCH/DELETE /api/admin/categories[/id]
GET/POST/PATCH/DELETE /api/admin/banners[/id]
GET/POST/PATCH/DELETE /api/admin/posts[/id]

GET    /api/admin/leads?status=&q=&page=
PATCH  /api/admin/leads/[id]                 // status, note
GET    /api/admin/leads/export               // .xlsx (sheetjs)

GET    /api/admin/settings
PUT    /api/admin/settings                   // bulk upsert key-value

POST   /api/admin/revalidate                 // body: { paths: string[] }
POST   /api/admin/change-password
```

Mọi `/api/admin/*`: kiểm `auth()`, validate Zod, trả lỗi shape `{ error: string, fields?: Record<string, string> }`.

### 5.3 Upload ảnh

- `multipart/form-data`, mỗi file ≤ 5MB, chỉ `image/jpeg|png|webp`.
- Tên file: `<timestamp>-<random6>.<ext>`.
- Lưu `/var/www/uploads/<year>/<month>/`.
- `sharp` sinh 2 size cho ảnh xe: `original` (max 1600px) + `thumb` (480px), convert webp.
- Banner: giữ nguyên size, optimize webp.
- Trả `{ url: "/uploads/...", thumb: "/uploads/...-thumb.webp" }`.
- Nginx serve `/uploads/` với `Cache-Control: public, max-age=31536000, immutable`.

### 5.4 Email & Telegram

`lib/mailer.ts` — Nodemailer transporter từ env (SMTP host/port/user/pass), helper `sendLeadEmail(lead, vehicle?)`.

`lib/telegram.ts`:
```ts
export async function sendTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = await getSetting("telegram_chat_id");
  if (!token || !chatId) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown" }),
  });
}
```

Quy trình lấy `chat_id`: anh tạo bot bằng @BotFather → set token vào env → nhắn `/start` cho bot từ tài khoản admin → admin vào trang Thiết lập điền `chat_id` (xem qua `getUpdates` lần đầu).

### 5.5 Cache & revalidation

- Sửa Vehicle/Category → `revalidatePath('/')`, `revalidatePath('/xe')`, `revalidatePath('/xe/' + slug, 'page')`.
- Sửa Banner → `revalidatePath('/')`.
- Sửa Post → `revalidatePath('/tin-tuc')`, `revalidatePath('/tin-tuc/' + slug, 'page')`.
- Sửa Setting → `revalidatePath('/', 'layout')` (header/footer dùng Setting).

### 5.6 Error handling

- `try/catch` mọi route, log qua `pino`.
- Unique violation → 409 message rõ.
- Validation → 400 với `fields`.
- Khác → 500 + log stack, message public "Đã có lỗi xảy ra".

---

## 6. UI/UX & design system

### 6.1 Design language

**Tông màu** (đăng ký vào `tailwind.config.ts` qua `theme.extend.colors.brand`):
- Primary green `#00A859`
- Primary dark `#005C36`
- Accent `#F5A623` (badge khuyến mãi)
- Text `#0F172A`, mute `#64748B`, soft bg `#F8FAFC`

**Typography:** Be Vietnam Pro (heading 700, body 400/500), tự host qua `next/font`.
**Spacing:** thang 14/16/18/24/32/48 px.
**Shape:** radius 12px card / 8px input/button. Container max-w 1280px.
**Icon:** lucide-react.

### 6.2 Layout trang chủ

| Section | Mô tả |
|---------|-------|
| Header sticky | Logo, menu, nút "Đăng ký lái thử" (mở modal chứa form lái thử, prefill `source=test-drive`). Mobile: drawer phải. Hotline + Zalo nổi góc phải-dưới. |
| Hero | Slider 21:9 desktop / 4:5 mobile, auto 5s, prev/next, dot. |
| Section xe | Tiêu đề + "Xem tất cả". Grid 4/2/1.2 cột (peek mobile). Card: ảnh 4:3, badge, tên, 3 spec, giá, nút Chi tiết. Hover zoom 1.05. |
| Technology | 3 cột icon-tiêu đề-mô tả từ Setting. |
| Promo banner | 1 ảnh full-width clickable, ẩn nếu trống. |
| Contact form | Card max-w 720px. Field: tên / SĐT / email / xe quan tâm (select từ DB) / lời nhắn / điều khoản. |
| Footer | 4 cột: about / sản phẩm / liên hệ / social + map iframe. |

### 6.3 Trang chi tiết xe

- Breadcrumb.
- 2 cột: gallery (ảnh lớn + thumbnail dọc) | tên / giá / spec table / mô tả / 2 nút "Đăng ký lái thử" + "Gọi tư vấn".
- Form lái thử nhúng dưới, prefill `vehicleId`.
- "Sản phẩm tương tự" — 4 xe cùng category.

### 6.4 Trang admin

- Sidebar 240px + main.
- Topbar: tên admin + dropdown.
- Bảng: TanStack Table (search, sort, pagination 20, bulk action).
- Form: 2 cột desktop / 1 cột mobile. Upload drag-drop + preview + xoá.
- Lead detail: button group đổi status, ô ghi chú.

### 6.5 Responsive

Breakpoint Tailwind: `sm 640 / md 768 / lg 1024 / xl 1280`.
Test bắt buộc trên iPhone 12 (390), iPad (768), laptop 1366, desktop 1920.
Hình ảnh dùng `next/image` với `sizes` chính xác.

### 6.6 Accessibility

- Mọi ảnh có `alt` (admin nhập khi upload).
- Tab order rõ, focus ring brand-500.
- Form `<label>` đầy đủ, lỗi `aria-describedby`.
- Tương phản WCAG AA — kiểm tra tay khi làm.

---

## 7. Bảo mật

- bcrypt cost 12.
- Cookie session HttpOnly + Secure + SameSite=Lax.
- Headers qua Next config: `X-Frame-Options DENY`, `X-Content-Type-Options nosniff`, CSP cơ bản (allow self + uploads + tin cậy).
- CSRF: NextAuth tự xử lý cho admin; `/api/leads` có rate-limit + honeypot.
- Validation Zod ở mọi endpoint, không tin client.
- MySQL bind `127.0.0.1`, user riêng cho app, GRANT tối thiểu.
- UFW chỉ mở 22, 80, 443.
- `SEED_ADMIN_PASSWORD` phải được đổi ngay sau deploy lần đầu.

---

## 8. Triển khai

### 8.1 Biến môi trường (`.env`)

```
NODE_ENV=production
NEXTAUTH_URL=https://<domain>
NEXTAUTH_SECRET=<openssl rand -base64 32>

DATABASE_URL=mysql://landing_user:<pass>@127.0.0.1:3306/landing_xm

UPLOAD_DIR=/var/www/uploads
PUBLIC_UPLOAD_BASE=/uploads

SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM="VinFast Xanh Mekong <noreply@<domain>>"

TELEGRAM_BOT_TOKEN=

SEED_ADMIN_EMAIL=admin@<domain>
SEED_ADMIN_PASSWORD=<đổi-ngay-sau-deploy>
```

`.env.example` commit, `.env` không.

### 8.2 Deploy lần đầu

1. Ubuntu 22.04, user `deploy` (không dùng root chạy app).
2. Cài Node 20 LTS (nvm), MySQL 8, Nginx, PM2 global, Certbot.
3. Tạo DB `landing_xm` charset `utf8mb4`, user riêng.
4. `git clone` → `npm ci` → `npx prisma migrate deploy` → `npm run seed` → `npm run build`.
5. PM2 fork mode 1 instance, log `/home/deploy/logs/`.
6. `mkdir -p /var/www/uploads && chown -R deploy:www-data /var/www/uploads`.
7. Nginx reverse proxy `/` → `127.0.0.1:3000`, location `/uploads/` → `/var/www/uploads/`, `client_max_body_size 10M`, gzip.
8. `certbot --nginx -d <domain>`, auto-renew sẵn.
9. UFW 22/80/443.

### 8.3 Cập nhật

`deploy.sh`:
```bash
set -e
git pull
npm ci
npx prisma migrate deploy
npm run build
pm2 reload ecosystem.config.js --update-env
```
Reload (không restart) để zero-downtime — Next.js build vào `.next/` thư mục riêng, PM2 reload kill graceful tiến trình cũ sau khi tiến trình mới ready.

### 8.4 Backup

- Cron 02:00 hằng ngày: `mysqldump landing_xm | gzip > /home/deploy/backups/db-$(date +%F).sql.gz`. Giữ 14 ngày.
- Uploads: `tar` `/var/www/uploads` mỗi tuần, giữ 4 tuần.
- (Tuỳ chọn) `rclone` sync backups lên Google Drive.

### 8.5 Giám sát

- `pm2 monit`, `pm2 logs landing-xm --err`.
- (Tuỳ chọn) UptimeRobot ping `/api/health` 5 phút, báo Telegram khi down.

---

## 9. Kiểm thử

- **Unit (vitest):** validators Zod, mailer mock, telegram mock, ratelimit, slugify.
- **E2E (playwright):** 3 flow tối thiểu — gửi form leads, đăng nhập admin, tạo + sửa xe.
- **Lighthouse mục tiêu:** Performance ≥ 90 mobile, SEO ≥ 95, A11y ≥ 95.

---

## 10. Lộ trình triển khai

| # | Milestone | Mô tả |
|---|-----------|-------|
| 1 | Khởi tạo | Next 15, Tailwind, Prisma, NextAuth, ESLint, Prettier, layout admin/public skeleton |
| 2 | Schema + seed | Migrate, seed 12 xe + setting + admin từ trang gốc |
| 3 | Public site | Trang chủ + chi tiết xe + tin tức + liên hệ, responsive, SEO |
| 4 | API leads | Form + email + Telegram + rate-limit + honeypot |
| 5 | Admin xe + danh mục + banner | CRUD đầy đủ, upload ảnh, revalidate |
| 6 | Admin tin tức + leads + thiết lập | TipTap editor, export Excel, settings form |
| 7 | Hardening | Test, security headers, Lighthouse, accessibility |
| 8 | Deploy | VPS, Nginx, SSL, PM2, cron backup, hướng dẫn vận hành |

Mỗi milestone có thể release/preview riêng, không cần đợi xong hết.

---

## 11. Quyết định đã chốt với khách hàng

- Mục đích: clone cùng đại lý VinFast Xanh Mekong.
- Stack: Next.js + Node + MySQL.
- Admin quản lý: xe + danh mục, banner/khuyến mãi, tin tức + leads, thiết lập chung + SEO.
- Nội dung khởi tạo: copy 12 mẫu xe + banner từ trang gốc, seed vào DB.
- Thông tin liên hệ: tạm giữ như trang gốc, sau đó admin tự đổi qua trang Thiết lập.
- Form liên hệ: lưu DB + gửi email + báo Telegram.
- Lưu ảnh: trên VPS (`/var/www/uploads`).
- Tài khoản admin: 1 duy nhất.
- VPS & domain: anh đã có sẵn.
