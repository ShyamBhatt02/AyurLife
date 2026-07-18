# AyurLife — Ayurvedic E-Commerce Platform

AyurLife is a full-stack, production-style Ayurvedic e-commerce platform: a Laravel 12 REST API, a React storefront, and a separate React admin dashboard. It ships with a real, seeded product catalog (real ingredient/lifestyle photography sourced from Wikimedia Commons under commercial-use licenses), role-based admin access, cart/checkout with a working Cash-on-Delivery flow, PDF invoices, and an architecture layer ready for Razorpay/Stripe/PayPal.

---

## Table of Contents

- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Feature List](#feature-list)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Database Configuration](#database-configuration)
- [Running the Project](#running-the-project)
- [Build Commands](#build-commands)
- [Testing](#testing)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Default Accounts](#default-accounts)
- [Documentation Index](#documentation-index)
- [Project Screenshots](#project-screenshots)

---

## Technology Stack

**Backend**
- Laravel 12 (PHP 8.2+)
- MySQL 8
- Laravel Sanctum (SPA/token authentication)
- Spatie `laravel-permission` (roles & permissions)
- `barryvdh/laravel-dompdf` (PDF invoices)
- Repository + Service layer architecture
- PHPUnit feature tests

**Storefront** (`frontend/`)
- React 19 + Vite
- React Router DOM v6
- Redux Toolkit + RTK Query
- Tailwind CSS v4
- Framer Motion
- React Hook Form + Zod
- React Toastify, React Icons
- Vitest + React Testing Library

**Admin Dashboard** (`admin/`)
- React 19 + Vite (separate application from the storefront)
- Redux Toolkit + RTK Query
- Tailwind CSS v4
- Recharts (analytics)
- React Hook Form + Zod

---

## Project Structure

```
AyurLife/
├── backend/                        # Laravel 12 API
│   ├── app/
│   │   ├── Console/Commands/       # Artisan commands (e.g. images:fetch-real)
│   │   ├── Http/Controllers/Api/V1/
│   │   │   ├── Admin/              # Admin-only controllers (role/permission gated)
│   │   │   ├── Auth/               # Registration, login, password reset
│   │   │   └── Storefront/         # Public + authenticated customer endpoints
│   │   ├── Http/Requests/          # Form Request validation
│   │   ├── Http/Resources/         # API Resource transformers
│   │   ├── Models/                 # Eloquent models
│   │   ├── Payments/               # Payment gateway interface + gateways
│   │   ├── Repositories/           # Repository pattern data access
│   │   └── Services/               # Business logic (Cart, Order, Coupon, Review)
│   ├── database/
│   │   ├── factories/
│   │   ├── migrations/
│   │   └── seeders/                # Roles, categories, 51 products, banners, blogs
│   ├── routes/
│   │   ├── api.php                 # /api/v1/* routes
│   │   └── web.php                 # Root status route + storage fallback route
│   └── tests/Feature/              # Auth, product, cart/checkout tests
│
├── frontend/                       # React storefront (customer-facing)
│   └── src/
│       ├── api/                    # Axios instance + RTK Query base query
│       ├── app/                    # Redux store, API slice
│       ├── components/             # layout, common, product components
│       ├── features/               # RTK Query endpoints per domain
│       ├── pages/                  # Route-level pages (Home, Shop, Cart, Account, ...)
│       ├── routes/                 # ProtectedRoute
│       └── test/                   # Vitest setup
│
├── admin/                          # React admin dashboard (separate app)
│   └── src/                        # Mirrors frontend/ structure
│
├── docs/                           # ER diagram, API docs, guides (see below)
├── screenshots/                    # Real screenshots referenced by this README
└── README.md
```

> **Architecture decision:** the admin dashboard is a **separate React application** (`admin/`), not a route inside the storefront. This gives a clean security boundary — it can be deployed to its own subdomain and locked down independently (VPN, IP allowlist, etc.) rather than shipping admin code in the public storefront bundle.

---

## Feature List

**Storefront**
- Home page with auto-rotating hero slider, promo banner strip, featured/trending/best-seller/new-arrival rails, category grid, testimonials, FAQ, blog preview, newsletter signup
- Full shop with search, category/brand/price/rating/stock filters, sorting, pagination
- Product detail with gallery, benefits/ingredients/usage/FAQ tabs, reviews, related info
- Cart, wishlist, coupon codes, multi-address checkout, Cash-on-Delivery orders
- Order history, order tracking with status timeline, downloadable PDF invoice
- Customer account (profile, password change, saved addresses)
- Blog, About, Contact, FAQ, and legal/policy pages
- Fully responsive (mobile, tablet, desktop) with a mobile nav drawer

**Admin Dashboard**
- Role-gated login (Super Admin / Admin / Manager)
- Dashboard with KPI cards + revenue chart (Recharts) + top-selling products
- Full CRUD: Products (with image upload + soft-delete/restore), Categories, Brands, Coupons, Banners, Blog posts
- Order management with status + payment status updates
- Customer management, review moderation, newsletter subscriber list, contact message inbox
- Site settings editor, Role & Permission management, Admin user management

**Platform-wide**
- Real product/category/banner/blog photography (Wikimedia Commons, commercial-license only — see `docs/payment-integration.md`-style sourcing notes in `app/Services/WikimediaImageService.php`)
- Consistent JSON API envelope and error shape
- Sanctum token auth shared between storefront and admin
- SEO: sitemap.xml, robots.txt, per-entity meta fields

---

## Prerequisites

- PHP 8.2+ (`mbstring`, `openssl`, `pdo_mysql`, `gd`, `fileinfo` extensions)
- Composer 2.x
- Node.js 18+ and npm
- MySQL 8.x

---

## Installation & Setup

### 1. Backend

```bash
cd backend
composer install
cp .env.example .env   # if starting fresh
php artisan key:generate
```

### 2. Storefront

```bash
cd frontend
npm install
cp .env.example .env   # if starting fresh
```

### 3. Admin Dashboard

```bash
cd admin
npm install
cp .env.example .env   # if starting fresh
```

Full step-by-step instructions (including troubleshooting) are in [`docs/installation-guide.md`](docs/installation-guide.md).

---

## Database Configuration

Edit `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ayurlife_db
DB_USERNAME=<your_db_username>
DB_PASSWORD=<your_db_password>

FRONTEND_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:5174,127.0.0.1:5173,127.0.0.1:5174
```

> Never commit a real `.env` file. `backend/.env` is already covered by `.gitignore` — use `backend/.env.example` as the template and fill in your own local database credentials.

Create the database and run migrations + seeders:

```bash
mysql -u root -e "CREATE DATABASE ayurlife_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link
```

The seeders populate roles/permissions, 3 demo accounts, 17 categories, 8 brands, 51 real Ayurvedic products, banners, blog posts, and site settings. Full schema and relationship documentation: [`docs/database-schema.md`](docs/database-schema.md) · ER diagram: [`docs/ER-diagram.md`](docs/ER-diagram.md).

To (re)populate real, commercially-licensed product/category/banner/blog photography from Wikimedia Commons:

```bash
php artisan images:fetch-real
```

---

## Running the Project

Run each in its own terminal:

```bash
# Terminal 1 — API
cd backend && php artisan serve --port=8000

# Terminal 2 — Storefront
cd frontend && npm run dev

# Terminal 3 — Admin
cd admin && npm run dev
```

| App | URL |
|---|---|
| API | http://localhost:8000/api/v1 |
| Storefront | http://localhost:5173 |
| Admin Dashboard | http://localhost:5174 |

---

## Build Commands

```bash
# Storefront production build
cd frontend && npm run build      # outputs to frontend/dist

# Admin production build
cd admin && npm run build         # outputs to admin/dist

# Backend production optimization
cd backend
composer install --no-dev --optimize-autoloader
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## Testing

```bash
# Backend feature tests (PHPUnit)
cd backend && php artisan test

# Storefront component tests (Vitest + React Testing Library)
cd frontend && npm run test
```

Current status: **14/14 backend tests passing**, **10/10 frontend tests passing** — covering registration/login (happy path + validation failure), product CRUD + permission checks, and cart/checkout including stock validation and empty-cart rejection.

---

## API Documentation

Full endpoint reference (auth, catalog, cart, orders, admin, CMS) with request/response examples: [`docs/API-documentation.md`](docs/API-documentation.md).

Roles & permissions matrix: [`docs/roles-permissions.md`](docs/roles-permissions.md).
Payment gateway architecture (COD live, Razorpay/Stripe/PayPal activation guide): [`docs/payment-integration.md`](docs/payment-integration.md).

---

## Deployment

Production deployment guide (Nginx config, `.env` hardening, queue worker, post-deploy checklist): [`docs/deployment-guide.md`](docs/deployment-guide.md).

---

## Default Accounts

Running `php artisan db:seed` creates one demo account per role (Super Admin, Manager, Customer) so you can log in locally without registering manually. The exact seeded email/password pairs are defined in [`backend/database/seeders/AdminUserSeeder.php`](backend/database/seeders/AdminUserSeeder.php) — check that file for the current values rather than relying on documentation that can drift out of sync with the code.

**These are local-development seed accounts only.** Rotate or remove them (`php artisan tinker` → update the `users` table, or edit the seeder before your first deploy) before this project ever touches a production environment or a publicly reachable database.

---

## Documentation Index

| Document | Description |
|---|---|
| [`docs/ER-diagram.md`](docs/ER-diagram.md) | Entity relationship diagram (Mermaid) |
| [`docs/database-schema.md`](docs/database-schema.md) | Full schema + relationship notes |
| [`docs/API-documentation.md`](docs/API-documentation.md) | Complete API endpoint reference |
| [`docs/installation-guide.md`](docs/installation-guide.md) | Step-by-step local setup |
| [`docs/deployment-guide.md`](docs/deployment-guide.md) | Production deployment guide |
| [`docs/roles-permissions.md`](docs/roles-permissions.md) | Role/permission matrix |
| [`docs/payment-integration.md`](docs/payment-integration.md) | Payment gateway architecture & activation |

---

## Project Screenshots

Real captures from the running application (Chrome headless, 1440×900, seeded demo data) — not mockups or placeholders. Each embed uses a repo-root-relative path under `/screenshots`.

### Storefront

**Home Page**
![Home Page](screenshots/home-page.png)

**Shop Page**
![Shop Page](screenshots/shop-page.png)

**Product Details Page**
![Product Details Page](screenshots/product-details-page.png)

**Cart Page**
![Cart Page](screenshots/cart-page.png)

**Checkout Page**
![Checkout Page](screenshots/checkout-page.png)

**About Us Page**
![About Us Page](screenshots/about-us-page.png)

**Blog Page**
![Blog Page](screenshots/blog-page.png)

**Contact Page**
![Contact Page](screenshots/contact-page.png)

**Customer Dashboard**
![Customer Dashboard](screenshots/customer-dashboard.png)

**Login Page**
![Login Page](screenshots/login-page.png)

**Registration Page**
![Registration Page](screenshots/registration-page.png)

### Admin Dashboard

**Admin Dashboard**
![Admin Dashboard](screenshots/admin-dashboard.png)

**Product Management**
![Product Management](screenshots/admin-product-management.png)

**Category Management**
![Category Management](screenshots/admin-category-management.png)

**Order Management**
![Order Management](screenshots/admin-order-management.png)

**Analytics Dashboard**
*(revenue chart and sales analytics are built into the main Dashboard screen rather than a separate page — see the chart panel above)*
![Analytics Dashboard](screenshots/admin-analytics-dashboard.png)

---

## License

This project was built as a commercial-style demo/starter platform. Review [`docs/deployment-guide.md`](docs/deployment-guide.md) and the payment/legal notes in the storefront's policy pages before using it for a real business.
