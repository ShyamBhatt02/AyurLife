# Roles & Permissions Matrix

Roles and permissions are managed via `spatie/laravel-permission`, seeded by `database/seeders/RolePermissionSeeder.php`. All permissions follow the `{module}.{action}` naming convention (e.g. `products.edit`).

## Roles

| Role | Description |
|---|---|
| `super-admin` | Full, unrestricted access to every module including Settings and Role Management. Cannot be deleted or have its permissions edited via the API. |
| `admin` | Full access to all operational modules (products, orders, customers, content, etc.) **except** Settings and Role/Permission management. |
| `manager` | Restricted operational access — product, order, and inventory management only. No access to customers deletion, roles, or settings. |
| `customer` | No admin permissions. Storefront-only account (registration, shopping, orders, reviews, wishlist). |

## Permission Matrix

| Module | Permission | Super Admin | Admin | Manager |
|---|---|:---:|:---:|:---:|
| Dashboard | `dashboard.view` | ✅ | ✅ | ✅ |
| Products | `products.view/create/edit/delete` | ✅ | ✅ | ✅ |
| Categories | `categories.view/create/edit/delete` | ✅ | ✅ | view/create/edit only |
| Brands | `brands.view/create/edit/delete` | ✅ | ✅ | view/create/edit only |
| Orders | `orders.view/create/edit/delete` | ✅ | ✅ | view/edit only |
| Customers | `customers.view/create/edit/delete` | ✅ | ✅ | ❌ |
| Reviews | `reviews.view/create/edit/delete` | ✅ | ✅ | view/edit/delete |
| Coupons | `coupons.view/create/edit/delete` | ✅ | ✅ | view/create/edit only |
| Banners | `banners.view/create/edit/delete` | ✅ | ✅ | ❌ |
| Blogs | `blogs.view/create/edit/delete` | ✅ | ✅ | ❌ |
| Newsletter | `newsletter.view/delete` | ✅ | ✅ | ❌ |
| Contact Messages | `contact-messages.view/reply/delete` | ✅ | ✅ | ❌ |
| Settings | `settings.view/edit` | ✅ | ❌ | ❌ |
| Roles | `roles.view/create/edit/delete` | ✅ | ❌ | ❌ |
| Admin User Management | *(route-gated by `role:super-admin`, no discrete permission)* | ✅ | ❌ | ❌ |

## Enforcement

- **API routes** (`routes/api.php`) are gated at two levels: an outer `role:super-admin|admin|manager` middleware on the whole `/admin` group, and per-route `permission:{module}.{action}` middleware for fine-grained control.
- **Admin-user management** (`/admin/admins/*`) is restricted purely to `super-admin` via `role:super-admin`, since creating/removing other admins is a sensitive, non-delegable action.
- **Frontend (admin dashboard)**: the sidebar navigation (`admin/src/components/layout/Sidebar.jsx`) reads the logged-in user's roles from the JWT/session response and hides nav items the role wouldn't have access to — this is a UX convenience only; the API is the actual enforcement boundary.
- **Storefront customer guard**: customers authenticate via the same `/auth/login` endpoint but are assigned the `customer` role, which has zero admin permissions — any attempt to hit `/admin/*` routes returns `403 Forbidden`.

## Default Seeded Accounts

`php artisan db:seed` creates one demo account per role (Super Admin, Manager, Customer). The seeded email/password pairs are defined in [`backend/database/seeders/AdminUserSeeder.php`](../backend/database/seeders/AdminUserSeeder.php) — treat that file as the source of truth rather than this doc, since credentials aren't duplicated here to avoid publishing a working password in plaintext.

**These are local-development seed accounts only — rotate or remove them before this project ever touches a production environment.**
