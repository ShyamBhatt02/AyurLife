# Database Schema & Relationships

Database: `ayurlife_db` (MySQL 8). All timestamps are `created_at`/`updated_at` unless noted. Tables marked **(soft delete)** include a `deleted_at` column.

## Core Tables

| Table | Purpose | Key Columns |
|---|---|---|
| `users` **(soft delete)** | Both admin and customer accounts, differentiated by Spatie role | `email` (unique), `phone`, `status` (active/inactive/banned) |
| `roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions` | Spatie `laravel-permission` package tables | — |
| `personal_access_tokens` | Sanctum API tokens | — |
| `categories` **(soft delete)** | Self-referencing for subcategories via `parent_id` | `slug` (unique), `status` |
| `brands` **(soft delete)** | Product manufacturers | `slug` (unique) |
| `products` **(soft delete)** | Core catalog entity | `slug`/`sku` (unique), `category_id`, `brand_id` FKs, `price`/`discount_price`, `stock`, `benefits`/`ingredients`/`faqs`/`tags` (JSON) |
| `product_images` | Gallery images per product | `product_id` FK, `sort_order` |
| `reviews` **(soft delete)** | Polymorphic — `reviewable_type` + `reviewable_id` (currently only `Product`) | `user_id` FK, `rating`, `is_approved` |
| `addresses` | Customer shipping/billing addresses | `user_id` FK, `is_default` |
| `carts`, `cart_items` | Persistent server-side cart per user | `cart_id`/`product_id` FKs, unique on `(cart_id, product_id)` |
| `wishlists` | Saved products per user | unique on `(user_id, product_id)` |
| `coupons` | Discount codes | `code` (unique), `type` (fixed/percentage), usage tracking |
| `orders` **(soft delete)** | Placed orders | `order_number` (unique), `coupon_id` FK, `shipping_address`/`billing_address` (JSON snapshot), `payment_method`/`payment_status`/`status` enums |
| `order_items` | Line items — snapshots product name/sku/price at time of order (not live FK data) | `order_id`/`product_id` FKs |
| `banners` | Homepage/promo banners | `position` (hero/promo/category) |
| `blogs` **(soft delete)** | Blog posts | `slug` (unique), `status` (draft/published) |
| `newsletter_subscribers` | Email list | `email` (unique) |
| `contact_messages` | Contact form submissions | `status` (new/read/replied) |
| `settings` | Key-value store for site config (shipping threshold, tax %, social links, etc.) | `key` (unique), `group` |

## Relationships (Eloquent)

- `User` hasMany `Address`, `Order`, `Review`, `Wishlist`, `Cart`, `Blog` (as author)
- `Category` belongsTo `Category` (parent), hasMany `Category` (children), hasMany `Product`
- `Brand` hasMany `Product`
- `Product` belongsTo `Category`, `Category` (subcategory), `Brand`; hasMany `ProductImage`, `OrderItem`; morphMany `Review`
- `Order` belongsTo `User`, `Coupon`; hasMany `OrderItem`
- `Cart` belongsTo `User`; hasMany `CartItem`
- `Review` belongsTo `User`; morphTo `reviewable`

## Design Decisions

- **Order line items are denormalized** (`product_name`, `product_sku`, `price` copied at order time) so that historical orders remain accurate even if a product is later renamed, repriced, or deleted.
- **Single `users` table** serves both storefront customers and admin/staff accounts, differentiated purely by Spatie role assignment — this avoids duplicating auth logic across two user models while still allowing a strict permission boundary (see `roles-permissions.md`).
- **JSON columns** (`benefits`, `ingredients`, `faqs`, `tags`, `shipping_address`) are used where the data is inherently a flexible list/object that doesn't need to be queried/filtered at the SQL level — keeps the schema lean without a bunch of one-off child tables.
- **Indexes**: `slug`, `sku`, `category_id`, `status`, `is_featured/trending/best_seller/new_arrival` on `products`; `status`/`user_id` on `orders`; composite unique indexes on pivot-style tables (`cart_items`, `wishlists`) to prevent duplicate rows.
