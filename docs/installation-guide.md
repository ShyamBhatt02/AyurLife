# Installation Guide

## Prerequisites

- PHP 8.2+ with extensions: `mbstring`, `openssl`, `pdo_mysql`, `gd`, `fileinfo`
- Composer 2.x
- Node.js 18+ and npm
- MySQL 8.x
- (Optional) WAMP/XAMPP/Laragon if developing on Windows

## 1. Clone / Copy the Project

```
AyurLife/
├── backend/     # Laravel 12 API
├── frontend/    # React storefront
├── admin/       # React admin dashboard
└── docs/
```

## 2. Backend Setup

```bash
cd backend
composer install
cp .env.example .env      # if starting fresh; otherwise edit the existing .env
php artisan key:generate
```

Edit `.env` and set your database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ayurlife_db
DB_USERNAME=root
DB_PASSWORD=

FRONTEND_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:5174,127.0.0.1:5173,127.0.0.1:5174
```

Create the database, then run migrations and seed demo data:

```bash
mysql -u root -e "CREATE DATABASE ayurlife_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link
```

This seeds: roles/permissions, a super-admin/manager/customer account (see `roles-permissions.md` for credentials), 18 categories, 8 brands, 45+ products with full Ayurvedic content, banners, blog posts, and site settings.

Start the API:

```bash
php artisan serve --port=8000
```

The API is now live at `http://localhost:8000/api/v1`. Visiting `http://localhost:8000/` returns a JSON status payload (not the Laravel welcome page).

## 3. Storefront Setup

```bash
cd ../frontend
npm install
```

Create/verify `.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_STORAGE_URL=http://localhost:8000/storage
```

```bash
npm run dev
```

Storefront runs at `http://localhost:5173` (Vite will pick the next free port if occupied — update `FRONTEND_URL`/CORS accordingly if so).

## 4. Admin Dashboard Setup

```bash
cd ../admin
npm install
```

`.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

```bash
npm run dev
```

Admin runs at `http://localhost:5174` by default. Log in with the seeded super-admin account.

## 5. Verify the Install

1. Open the storefront — the homepage should show live product/category data, not placeholder content.
2. Register a new customer account, add a product to cart, and complete a Cash-on-Delivery checkout.
3. Open the admin dashboard, log in as `admin@ayurlife.com`, and confirm the dashboard stats reflect the order you just placed.
4. Download the invoice PDF from the order detail page.

## Troubleshooting

| Issue | Fix |
|---|---|
| CORS errors in browser console | Ensure `FRONTEND_URL`/`ADMIN_URL` in backend `.env` match the actual Vite dev server ports, then `php artisan config:clear`. |
| 401 immediately after login | Check `SANCTUM_STATEFUL_DOMAINS` includes your frontend's host:port. |
| Images not loading | Run `php artisan storage:link` and confirm `VITE_STORAGE_URL` points at `{APP_URL}/storage`. |
| `php artisan serve` port already in use | Pass `--port=8001` and update the frontend `.env` `VITE_API_URL` accordingly. |
