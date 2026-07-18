# AyurLife — Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : has
    USERS ||--o{ ORDERS : places
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ WISHLISTS : has
    USERS ||--o{ CARTS : has
    USERS ||--o{ BLOGS : authors
    USERS }o--o{ ROLES : "has (Spatie)"
    ROLES }o--o{ PERMISSIONS : "has (Spatie)"

    CATEGORIES ||--o{ CATEGORIES : "parent/children"
    CATEGORIES ||--o{ PRODUCTS : categorizes
    BRANDS ||--o{ PRODUCTS : manufactures

    PRODUCTS ||--o{ PRODUCT_IMAGES : has
    PRODUCTS ||--o{ REVIEWS : "receives (polymorphic)"
    PRODUCTS ||--o{ CART_ITEMS : "added as"
    PRODUCTS ||--o{ ORDER_ITEMS : "ordered as"
    PRODUCTS ||--o{ WISHLISTS : "saved as"

    CARTS ||--o{ CART_ITEMS : contains
    ORDERS ||--o{ ORDER_ITEMS : contains
    ORDERS }o--|| COUPONS : "may use"

    USERS {
        bigint id PK
        string name
        string email UK
        string phone
        string password
        enum status
        timestamp deleted_at
    }

    CATEGORIES {
        bigint id PK
        bigint parent_id FK
        string name
        string slug UK
        enum status
        timestamp deleted_at
    }

    BRANDS {
        bigint id PK
        string name
        string slug UK
        enum status
        timestamp deleted_at
    }

    PRODUCTS {
        bigint id PK
        bigint category_id FK
        bigint subcategory_id FK
        bigint brand_id FK
        string name
        string slug UK
        string sku UK
        decimal price
        decimal discount_price
        int stock
        json benefits
        json ingredients
        json faqs
        json tags
        bool is_featured
        bool is_trending
        bool is_best_seller
        bool is_new_arrival
        enum status
        decimal average_rating
        int reviews_count
        timestamp deleted_at
    }

    PRODUCT_IMAGES {
        bigint id PK
        bigint product_id FK
        string image
        int sort_order
    }

    REVIEWS {
        bigint id PK
        bigint user_id FK
        string reviewable_type
        bigint reviewable_id
        tinyint rating
        string title
        text comment
        bool is_approved
        timestamp deleted_at
    }

    CARTS {
        bigint id PK
        bigint user_id FK
        string session_id
    }

    CART_ITEMS {
        bigint id PK
        bigint cart_id FK
        bigint product_id FK
        int quantity
        decimal price
    }

    WISHLISTS {
        bigint id PK
        bigint user_id FK
        bigint product_id FK
    }

    ADDRESSES {
        bigint id PK
        bigint user_id FK
        string full_name
        string phone
        string address_line1
        string city
        string state
        string postal_code
        string country
        bool is_default
    }

    COUPONS {
        bigint id PK
        string code UK
        enum type
        decimal value
        decimal min_order_amount
        decimal max_discount_amount
        int usage_limit
        int used_count
        enum status
    }

    ORDERS {
        bigint id PK
        string order_number UK
        bigint user_id FK
        bigint coupon_id FK
        json shipping_address
        json billing_address
        decimal subtotal
        decimal discount_amount
        decimal shipping_amount
        decimal tax_amount
        decimal total_amount
        enum payment_method
        enum payment_status
        enum status
        timestamp deleted_at
    }

    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        string product_name
        string product_sku
        decimal price
        int quantity
        decimal total
    }

    BANNERS {
        bigint id PK
        string title
        string image
        enum position
        int sort_order
        enum status
    }

    BLOGS {
        bigint id PK
        bigint user_id FK
        string title
        string slug UK
        text content
        string category
        json tags
        enum status
        timestamp published_at
        timestamp deleted_at
    }

    NEWSLETTER_SUBSCRIBERS {
        bigint id PK
        string email UK
        enum status
    }

    CONTACT_MESSAGES {
        bigint id PK
        string name
        string email
        text message
        enum status
    }

    SETTINGS {
        bigint id PK
        string key UK
        text value
        string type
        string group
    }
```

## Notes

- **Reviews** is polymorphic (`reviewable_type` / `reviewable_id`) so it can be extended beyond `Product` to other reviewable models in the future without a schema change.
- **Categories** is self-referencing (`parent_id`) to support category → subcategory nesting.
- **Products, Categories, Brands, Orders, Reviews, Blogs, Users** all use soft deletes (`deleted_at`), per the spec's data-safety requirement.
- **Roles & Permissions** are managed entirely by the `spatie/laravel-permission` package's own tables (`roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions`), not modeled above since they're package-owned.
