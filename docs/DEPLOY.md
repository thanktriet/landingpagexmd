# Hướng dẫn deploy VPS

Stack: Ubuntu 22.04 LTS, Node 20, PostgreSQL 14+, Nginx, PM2.

## 1. Chuẩn bị server

```bash
# user deploy không sudo cho việc app, root chỉ dùng để cài
sudo adduser deploy
sudo usermod -aG sudo deploy
sudo ufw allow 22 && sudo ufw allow 80 && sudo ufw allow 443
sudo ufw enable
```

Đăng nhập bằng user `deploy` cho các bước sau.

## 2. Cài Node 20

```bash
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 20
nvm alias default 20
npm i -g pm2
```

## 3. Cài PostgreSQL

VPS đã có Postgres thì bỏ qua, chỉ cần tạo DB + user.

```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
```

Tạo DB và user:

```bash
sudo -u postgres psql <<'SQL'
CREATE DATABASE landing_nt;
CREATE USER landing_user WITH ENCRYPTED PASSWORD '<MAT_KHAU_MANH>';
GRANT ALL PRIVILEGES ON DATABASE landing_nt TO landing_user;
\c landing_nt
GRANT ALL ON SCHEMA public TO landing_user;
SQL
```

Postgres mặc định bind `127.0.0.1`. Kiểm tra `/etc/postgresql/<ver>/main/postgresql.conf` đảm bảo `listen_addresses = 'localhost'` và `pg_hba.conf` dùng `scram-sha-256` hoặc `md5` cho `host  landing_nt  landing_user  127.0.0.1/32`.

`DATABASE_URL` trong `.env`:
```
DATABASE_URL=postgresql://landing_user:<MAT_KHAU_MANH>@127.0.0.1:5432/landing_nt?schema=public
```

## 4. Cài Nginx + Certbot

```bash
sudo apt install -y nginx certbot python3-certbot-nginx
```

## 5. Lấy code & cấu hình

```bash
cd /home/deploy
git clone <repo-url> landing-nt
cd landing-nt
cp .env.example .env
nano .env   # điền DATABASE_URL, NEXTAUTH_SECRET (openssl rand -base64 32),
            # SMTP_*, TELEGRAM_BOT_TOKEN, SEED_ADMIN_*, NEXTAUTH_URL=https://<domain>
mkdir -p /home/deploy/logs

# Tạo thư mục uploads
sudo mkdir -p /var/www/uploads
sudo chown -R deploy:www-data /var/www/uploads
sudo chmod -R 0775 /var/www/uploads

# Đặt UPLOAD_DIR=/var/www/uploads trong .env
```

## 6. Build lần đầu

```bash
cd /home/deploy/landing-nt
npm ci
npx prisma migrate deploy
npm run seed
npm run build
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd   # chạy lệnh được in ra để PM2 tự khởi động sau reboot
```

## 7. Cấu hình Nginx

```bash
sudo cp /home/deploy/landing-nt/nginx.conf.example /etc/nginx/sites-available/landing-nt
sudo nano /etc/nginx/sites-available/landing-nt   # thay namthang.example.vn
sudo ln -s /etc/nginx/sites-available/landing-nt /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## 8. SSL Let's Encrypt

```bash
sudo certbot --nginx -d namthang.example.vn
# chọn redirect HTTP → HTTPS
```

Auto-renew sẵn qua systemd timer. Kiểm tra: `sudo certbot renew --dry-run`.

## 9. Cấu hình bot Telegram

1. Mở Telegram, chat @BotFather, lệnh `/newbot`, lấy token. Bỏ vào `.env` ở `TELEGRAM_BOT_TOKEN=`.
2. Restart app: `pm2 reload landing-nt --update-env`.
3. Mở chat với bot mới, gửi `/start`.
4. Lấy `chat_id`: truy cập `https://api.telegram.org/bot<TOKEN>/getUpdates`, copy `chat.id` từ JSON.
5. Đăng nhập admin → Thiết lập → Thông báo → dán `chat_id` vào, lưu.
6. Test bằng cách submit form liên hệ trên trang public.

## 10. Cron backup

```bash
crontab -e
```

Thêm:
```
# Backup DB 02:00 hằng ngày
0 2 * * * /home/deploy/landing-nt/scripts/backup-db.sh >> /home/deploy/logs/backup-db.log 2>&1
# Backup uploads 03:00 chủ nhật
0 3 * * 0 /home/deploy/landing-nt/scripts/backup-uploads.sh >> /home/deploy/logs/backup-uploads.log 2>&1
```

```bash
chmod +x /home/deploy/landing-nt/scripts/*.sh
# Chạy thử bằng tay
/home/deploy/landing-nt/scripts/backup-db.sh
ls -la /home/deploy/backups
```

## Cập nhật về sau

```bash
cd /home/deploy/landing-nt
./deploy.sh
```

`deploy.sh` sẽ pull, cài deps, migrate, build và reload PM2 zero-downtime.

## Theo dõi

- `pm2 status`, `pm2 monit`, `pm2 logs landing-nt --err`.
- `tail -f /var/log/nginx/error.log`.
- (Tuỳ chọn) UptimeRobot ping `https://<domain>/api/health` mỗi 5 phút, alert qua email/Telegram.

## Sau deploy lần đầu

1. Đăng nhập `/admin/login` bằng `SEED_ADMIN_*`.
2. Vào trang **Đổi mật khẩu** đổi ngay.
3. Vào **Thiết lập** điền hotline, địa chỉ, social, email nhận leads, telegram_chat_id.
4. Vào **Banner** thay 2 banner placeholder bằng ảnh thật.
5. Vào **Xe** cập nhật giá / ảnh / mô tả từng mẫu xe.
