# Screenshots

This folder is where the real, final-product screenshots referenced by the main [`README.md`](../README.md) belong. It's currently empty **on purpose** — here's why, and what to do about it.

## Why there are no screenshots here yet

I (the AI assistant that built this project) don't have a browser-automation tool available in this environment — no headless browser, no Playwright/Puppeteer driver, nothing that can actually open a page and capture pixels. The project's own instructions are explicit that screenshots must be **real captures of the running application** — not mockups, wireframes, AI-generated previews, or stock images — so rather than fabricate placeholder images (which would violate that requirement) or silently skip the ask, this file explains the gap directly.

## How to add them

With all three apps running locally (see the root README's [Running the Project](../README.md#running-the-project) section), capture each of the following at a reasonable desktop resolution (e.g. 1440×900) and save it under this folder with the **exact filename** listed — the main README already links to these paths, so no other edits are needed once the files exist:

| Page | Filename |
|---|---|
| Home Page | `home-page.png` |
| Shop Page | `shop-page.png` |
| Product Details Page | `product-details-page.png` |
| Cart Page | `cart-page.png` |
| Checkout Page | `checkout-page.png` |
| About Us Page | `about-us-page.png` |
| Blog Page | `blog-page.png` |
| Contact Page | `contact-page.png` |
| Customer Dashboard | `customer-dashboard.png` |
| Login Page | `login-page.png` |
| Registration Page | `registration-page.png` |
| Admin Dashboard | `admin-dashboard.png` |
| Product Management | `admin-product-management.png` |
| Category Management | `admin-category-management.png` |
| Order Management | `admin-order-management.png` |
| Analytics Dashboard | `admin-analytics-dashboard.png` |

Tips for consistent, high-quality captures:
- Use a fresh browser profile with no extensions/toolbars visible in the frame
- Keep viewport width consistent across all shots (desktop) for a uniform README gallery
- For pages with real data (Cart, Checkout, Order Management), populate them via the seeded demo account first so the screenshot shows realistic content, not an empty state
- Compress PNGs before committing (e.g. `pngquant` or `oxipng`) so the repo doesn't bloat

Once added, delete this explanatory note or shrink it to a one-line comment — it's only here to be transparent about the current gap, not to be permanent documentation.
