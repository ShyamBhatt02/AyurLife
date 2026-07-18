# AyurLife API Documentation

Base URL (local): `http://localhost:8000/api/v1`

All responses follow a consistent envelope:

```json
{ "success": true, "message": "Success", "data": { } }
```

Errors:

```json
{ "success": false, "message": "The provided credentials are incorrect.", "errors": { "email": ["..."] } }
```

Validation errors (422) use Laravel's standard `errors` object keyed by field name. Authentication is via **Laravel Sanctum** bearer tokens — include `Authorization: Bearer {token}` on all authenticated requests.

---

## Auth

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| POST | `/auth/register` | – | Register a new customer. Returns `{ user, token }`. |
| POST | `/auth/login` | – | Login. Returns `{ user, token }`. |
| POST | `/auth/logout` | ✅ | Revoke current token. |
| GET | `/auth/me` | ✅ | Current authenticated user. |
| PUT | `/auth/profile` | ✅ | Update `name`, `phone`, `email`. |
| PUT | `/auth/change-password` | ✅ | Body: `current_password`, `password`, `password_confirmation`. |
| POST | `/auth/forgot-password` | – | Body: `email`. Sends reset link. |
| POST | `/auth/reset-password` | – | Body: `email`, `token`, `password`, `password_confirmation`. |

**Example — Login**

```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@ayurlife.com","password":"Customer@12345"}'
```

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": { "id": 3, "name": "Demo Customer", "email": "customer@ayurlife.com", "roles": ["customer"] },
    "token": "3|abcdef123456..."
  }
}
```

---

## Catalog (Public)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | Top-level categories with nested children. |
| GET | `/categories/{slug}` | Single category + children. |
| GET | `/brands` | All active brands. |
| GET | `/brands/{slug}` | Single brand. |
| GET | `/products` | Paginated, filterable product list. See query params below. |
| GET | `/products/suggestions?q=` | Typeahead search (max 8 results). |
| GET | `/products/{slug}` | Single product (increments `views_count`). |
| GET | `/products/{product}/reviews` | Approved reviews for a product. |
| POST | `/products/{product}/reviews` | ✅ Auth required. Body: `rating` (1-5), `title?`, `comment?`. Created as pending approval. |

**Product list query params**: `search`, `category` (slug), `brand` (slug), `min_price`, `max_price`, `in_stock` (1), `rating` (min), `featured` (1), `trending` (1), `best_seller` (1), `new_arrival` (1), `sort` (`latest`\|`price_asc`\|`price_desc`\|`rating`\|`name`), `page`, `per_page`.

---

## Cart, Wishlist, Coupons, Addresses (Auth Required)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/cart` | Current user's cart with items + subtotal. |
| POST | `/cart/items` | Body: `product_id`, `quantity`. |
| PUT | `/cart/items/{itemId}` | Body: `quantity`. |
| DELETE | `/cart/items/{itemId}` | Remove one line item. |
| DELETE | `/cart` | Clear entire cart. |
| GET | `/wishlist` | Saved products. |
| POST | `/wishlist/{productId}` | Add to wishlist. |
| DELETE | `/wishlist/{productId}` | Remove from wishlist. |
| POST | `/coupons/validate` | Body: `code`, `subtotal`. Returns discount amount if valid. |
| GET/POST/PUT/DELETE | `/addresses[/{id}]` | Full CRUD on the current user's saved addresses. |

---

## Orders & Checkout (Auth Required)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders` | Paginated order history. |
| POST | `/orders` | Checkout. Body: `shipping_address{}`, `billing_address?{}`, `payment_method` (`cod`\|`razorpay`\|`stripe`\|`paypal`), `coupon_code?`, `notes?`. |
| GET | `/orders/{orderNumber}` | Single order detail. |
| POST | `/orders/{orderNumber}/cancel` | Cancel (only if not shipped/delivered) — restocks items. |
| GET | `/orders/{orderNumber}/invoice` | Downloads a PDF invoice (DomPDF). |

**Checkout example**

```json
{
  "shipping_address": {
    "full_name": "Jane Doe", "phone": "9999999999",
    "address_line1": "123 Main St", "city": "Bengaluru",
    "state": "Karnataka", "postal_code": "560001", "country": "India"
  },
  "payment_method": "cod",
  "coupon_code": "WELCOME10"
}
```

Order totals are computed server-side: `subtotal - discount + shipping (free above ₹599, else ₹49) + tax (5%)`.

---

## CMS & Misc (Public)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/banners?position=hero` | Active banners, optionally filtered by position. |
| GET | `/blogs` | Paginated published blog posts. |
| GET | `/blogs/{slug}` | Single blog post. |
| POST | `/newsletter/subscribe` | Body: `email`. |
| POST | `/contact` | Body: `name`, `email`, `phone?`, `subject?`, `message`. |
| GET | `/sitemap.xml` | Auto-generated XML sitemap (products, categories, blogs). |
| GET | `/robots.txt` | Robots directives. |
| POST | `/webhooks/{gateway}` | Payment gateway webhook receiver (`razorpay`\|`stripe`\|`paypal`). See `payment-integration.md`. |

---

## Admin API (`/admin/*`)

All routes require `auth:sanctum` + `role:super-admin|admin|manager`, plus a specific `permission:{module}.{action}` middleware per route (see `roles-permissions.md`). Base path: `/api/v1/admin`.

| Module | Endpoints |
|---|---|
| Dashboard | `GET /dashboard/stats`, `GET /dashboard/sales-analytics?from=&to=` |
| Products | `GET,POST /products`, `GET,POST /products/{id}` (POST=update, multipart), `DELETE /products/{id}`, `POST /products/{id}/restore`, `DELETE /products/{id}/force`, `DELETE /products/{id}/images/{imageId}` |
| Categories | `GET,POST /categories`, `GET,POST /categories/{id}`, `DELETE /categories/{id}`, `POST /categories/{id}/restore` |
| Brands | `GET,POST /brands`, `GET,POST /brands/{id}`, `DELETE /brands/{id}` |
| Orders | `GET /orders`, `GET /orders/{id}`, `PUT /orders/{id}/status`, `PUT /orders/{id}/payment-status` |
| Customers | `GET /customers`, `GET /customers/{id}`, `PUT /customers/{id}/status`, `DELETE /customers/{id}` |
| Reviews | `GET /reviews`, `PUT /reviews/{id}/approve`, `DELETE /reviews/{id}` |
| Coupons | `GET,POST /coupons`, `GET,PUT /coupons/{id}`, `DELETE /coupons/{id}` |
| Banners | `GET,POST /banners`, `POST /banners/{id}` (update), `DELETE /banners/{id}` |
| Blogs | `GET,POST /blogs`, `GET,POST /blogs/{id}` (update), `DELETE /blogs/{id}` |
| Newsletter | `GET /newsletter`, `DELETE /newsletter/{id}` |
| Contact Messages | `GET /contact-messages[/{id}]`, `PUT /contact-messages/{id}/reply`, `DELETE /contact-messages/{id}` |
| Settings | `GET /settings`, `PUT /settings` (body: `settings: [{key, value}]`) |
| Roles | `GET /roles`, `GET /permissions`, `POST /roles`, `PUT /roles/{id}`, `DELETE /roles/{id}` |
| Admin Users | `GET,POST /admins` (super-admin only), `PUT /admins/{id}/role`, `DELETE /admins/{id}` |

**Note on file uploads**: product/category/brand/banner/blog create & update endpoints accept `multipart/form-data`. Update endpoints use `POST` (not `PUT`) because PHP does not natively parse multipart bodies on PUT requests — this is standard Laravel practice.

---

## Error Response Shape

| Status | Meaning |
|---|---|
| 200/201 | Success |
| 401 | Unauthenticated (missing/invalid token) |
| 403 | Authenticated but lacking permission |
| 404 | Resource not found |
| 422 | Validation failure (`errors` object present) |
| 500 | Server error (logged; generic message in production) |
