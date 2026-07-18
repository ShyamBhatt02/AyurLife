# Production Deployment Guide

This guide covers deploying AyurLife's three applications (Laravel API, React storefront, React admin) to a production environment. It assumes a Linux VPS (Ubuntu 22.04+) with Nginx, but the same steps translate to most hosts.

## 1. Server Requirements

- PHP 8.2+ with `mbstring`, `openssl`, `pdo_mysql`, `gd`, `fileinfo`, `opcache`
- MySQL 8.x (or managed equivalent — RDS, PlanetScale, etc.)
- Nginx or Apache
- Node.js 18+ (build-time only, for compiling the two React apps)
- Composer 2.x
- A process manager (`supervisor` or `systemd`) for queue workers

## 2. Backend (Laravel API)

```bash
cd backend
composer install --no-dev --optimize-autoloader
cp .env.example .env
php artisan key:generate
```

Set production `.env` values:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.yourdomain.com

DB_CONNECTION=mysql
DB_HOST=<prod-host>
DB_DATABASE=ayurlife_db
DB_USERNAME=<prod-user>
DB_PASSWORD=<prod-password>

FRONTEND_URL=https://yourdomain.com
ADMIN_URL=https://admin.yourdomain.com
SANCTUM_STATEFUL_DOMAINS=yourdomain.com,admin.yourdomain.com

QUEUE_CONNECTION=database
SESSION_SECURE_COOKIE=true
```

```bash
php artisan migrate --force
php artisan db:seed --force   # first deploy only — review seed data before running on real prod data
php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

Point your web server's document root at `backend/public`. Example Nginx server block:

```nginx
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;
    root /var/www/AyurLife/backend/public;

    ssl_certificate     /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    index index.php;
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php8.2-fpm.sock;
    }
    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

**Queue worker** (for password reset emails, future async jobs): run under supervisor —

```ini
[program:ayurlife-worker]
command=php /var/www/AyurLife/backend/artisan queue:work --sleep=3 --tries=3
autostart=true
autorestart=true
numprocs=1
```

## 3. Storefront (React)

```bash
cd frontend
npm ci
```

Set production env in `.env.production`:

```env
VITE_API_URL=https://api.yourdomain.com/api/v1
VITE_STORAGE_URL=https://api.yourdomain.com/storage
```

```bash
npm run build
```

Deploy the generated `dist/` folder as a static site (Nginx, Vercel, Netlify, S3+CloudFront, etc.). Example Nginx block for the SPA (with client-side routing fallback):

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    root /var/www/AyurLife/frontend/dist;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 4. Admin Dashboard (React)

Same pattern as the storefront, deployed to a separate subdomain for a clear security boundary:

```bash
cd admin
npm ci
# .env.production: VITE_API_URL=https://api.yourdomain.com/api/v1
npm run build
```

Deploy `dist/` to `admin.yourdomain.com`. **Strongly recommend** putting this behind an additional layer (VPN, IP allowlist, or at minimum a robots.txt `Disallow: /` + no public links) since it's a privileged surface.

## 5. Post-Deploy Checklist

- [ ] `APP_DEBUG=false` and `APP_ENV=production` in backend `.env`
- [ ] HTTPS enforced on all three domains (Let's Encrypt via certbot, or your CDN's TLS)
- [ ] CORS `allowed_origins` in `config/cors.php` restricted to your real production domains only
- [ ] Database backups scheduled (e.g. nightly `mysqldump` to S3)
- [ ] Change all seeded default passwords (`admin@ayurlife.com`, etc.)
- [ ] Set up a real mail driver (`MAIL_MAILER`) for password resets — the default `log` driver only writes to `storage/logs`
- [ ] Configure a real payment gateway if going beyond COD (see `payment-integration.md`)
- [ ] Set up log rotation / monitoring (Laravel writes to `storage/logs/laravel.log`)
- [ ] Enable OPcache in `php.ini` for production PHP performance
