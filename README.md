# ShopSmart — Modern Fashion E-commerce Platform

ShopSmart is a full-stack **MERN + TypeScript** fashion e-commerce platform consisting of three applications sharing one Express API and MongoDB database:

- **`client/`** — Customer storefront (editorial UI, variant inventory picker, wishlist, bag, checkout, orders, and **ShopSmart AI** shopping concierge)
- **`admin/`** — RBAC-protected Admin Dashboard (KPIs, 14-day sales chart, product & variant CRUD, order fulfillment, low-stock restock desk, customers, and payment audit log)
- **`server/`** — Express 5 + TypeScript + MongoDB REST API (isolated HttpOnly cookie RBAC, Brevo SMTP emails, Razorpay Test Mode, atomic stock reservation, and Google Gemini AI assistant)

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Customer Storefront (`client/`)** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Motion (Framer Motion), GSAP + Lenis, Axios, Lucide React |
| **Admin Dashboard (`admin/`)** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Recharts, Axios, Lucide React |
| **Backend API (`server/`)** | Node.js, Express 5, TypeScript, MongoDB + Mongoose, Zod, bcryptjs, JWT (`HttpOnly` cookies), Nodemailer (Brevo SMTP), Razorpay Node SDK |
| **AI Assistant** | Google Gemini API (`gemini-3.5-flash-lite` free tier) grounded in live MongoDB data with deterministic fallback |

---

## Project Structure

```text
ShopSmart/
├── client/                  # Customer storefront (http://localhost:5173)
│   ├── public/              # Brand favicon & static assets
│   └── src/
│       ├── assets/          # Brand SVGs & optimized WebP campaign images
│       ├── components/
│       │   ├── ai/          # ShopSmartAssistant (Rufus-style drawer)
│       │   ├── auth/        # RequireAuth route guard
│       │   ├── catalog/     # ProductCatalogView, OrganizedCategoryDirectory
│       │   ├── checkout/    # Reusable AddressManager
│       │   ├── common/      # Button, ProductCard, Skeleton, BackButton, etc.
│       │   ├── home/        # Editorial homepage sections
│       │   └── layout/      # Navbar, MegaMenu, MobileMenu, Footer
│       ├── context/         # AuthContext, WishlistContext, CartContext
│       ├── layouts/         # MainLayout
│       ├── lib/             # Axios client (X-Auth-Portal: client), Razorpay loader
│       ├── pages/           # Home, Men, Women, Search, ProductDetail, Cart, Checkout, Orders, Account, Auth, etc.
│       └── routes/          # AppRoutes
│
├── admin/                   # Admin dashboard (http://localhost:5174)
│   └── src/
│       ├── components/      # AdminLayout (responsive sidebar/drawer), RequireAdmin, StatusBadge, BrandLogo
│       ├── context/         # AuthContext (enforces role: "admin")
│       ├── lib/             # Axios client (X-Auth-Portal: admin)
│       └── pages/           # Login, Overview, Products, ProductForm, Orders, OrderDetail, Inventory, Users, Payments
│
└── server/                  # Express + MongoDB API (http://localhost:5000)
    ├── scripts/
    │   ├── seedProducts.ts           # Idempotent demo catalog seeder (65 products)
    │   ├── migrateProductVariants.ts # Non-destructive variant inventory migration (265 variants)
    │   └── createAdmin.ts            # Create / promote / reset-password for admin accounts
    ├── seed-data/           # products.json demo dataset
    ├── uploads/
    │   └── shopsmart-seed/  # Served read-only at /uploads/shopsmart-seed/*.webp
    └── src/
        ├── config/          # env.ts, db.ts
        ├── controller/      # auth, user, product, wishlist, cart, address, order, paymentWebhook, admin, ai
        ├── middleware/      # requireAuth, requireRole (RBAC)
        ├── models/          # User, PendingSignup, PasswordReset, Product, Address, Order, Payment, PaymentEvent
        ├── modules/         # auth, products, cart, orders, ai services & Zod schemas
        ├── routes/          # Express routers
        ├── types/           # Shared TypeScript interfaces & DTOs
        └── utils/           # token.ts, mailer.ts, razorpay.ts
```

---

## System Workflows

### 1. Overall Architecture

```mermaid
flowchart LR
  C["Client Storefront (5173)"] -- "X-Auth-Portal: client" --> API["Express API (5000)"]
  A["Admin Dashboard (5174)"] -- "X-Auth-Portal: admin" --> API
  API --> DB[("MongoDB")]
  API --> SMTP["Brevo SMTP (Emails)"]
  API --> RZP["Razorpay (Test Mode)"]
  API --> AI["Google Gemini API"]
```

### 2. Isolated Authentication & RBAC Flow

Client and Admin use **separate HttpOnly cookies** so both portals can stay logged in simultaneously in the same browser (even on `localhost`) without overwriting each other on page refresh.

```mermaid
flowchart TD
  U1["Customer Login / OTP Signup"] --> C1["Sets shopsmart_client_token cookie"]
  U2["Admin Login (portal: admin)"] --> CheckRole{"role === admin?"}
  CheckRole -- "No" --> Deny["403 Forbidden"]
  CheckRole -- "Yes" --> C2["Sets shopsmart_admin_token cookie"]
  C1 --> ClientAPI["/api/cart, /wishlist, /addresses, /orders, /users/me"]
  C2 --> AdminAPI["/api/admin/* (requireRole admin)"]
```

- **Signup:** Name, email, password → hashed 6-digit OTP emailed via Brevo → verified → user created with role `"client"`.
- **Forgot Password:** Email OTP → hashed verification (`PasswordReset` with TTL expiry) → password updated securely.
- **Logout:** Clears only the active portal's cookie.

### 3. Variant Inventory & Shopping Bag Flow

- Every product stores a `variants[]` array (`id`, `sku`, `color`, `size`, `stock`). Total `stock`, `colors`, and `sizes` are derived automatically.
- Switching colour on `/products/:slug` dynamically updates available sizes, disables out-of-stock sizes, resets invalid selections, and caps quantity to `variant.stock - alreadyInBag`.
- Cart items are persisted in MongoDB **without storing prices** — every `GET /api/cart`, `POST`, and `PATCH` recalculates live prices, discounts, and stock limits directly from the database.
- Adding to bag **never deducts stock** permanently.

### 4. Checkout, COD & Razorpay Test Mode Flow

Pricing is calculated strictly on the backend: **₹49 delivery fee** below **₹999**; **FREE delivery** for orders of **₹999 or above** (after product discounts).

```mermaid
sequenceDiagram
  participant User as Customer
  participant FE as Client App
  participant BE as Express API
  participant DB as MongoDB
  participant RZP as Razorpay Test API

  User->>FE: Choose address + payment method
  alt Cash on Delivery (COD)
    FE->>BE: POST /api/orders/cod (addressId, clientRequestId)
    BE->>DB: Validate cart & atomically decrement variant stock
    BE->>DB: Create Order (Placed / pending) + clear purchased cart items
    BE-->>User: Queue confirmation email (once)
    BE-->>FE: 201 Order Confirmed
  else Razorpay Online (Test Mode)
    FE->>BE: POST /api/orders/razorpay/create
    BE->>DB: Reserve variant stock (15-min expiry)
    BE->>RZP: Create order in paise (INR)
    BE-->>FE: razorpay order_id + key_id (no secret)
    FE->>RZP: Open Standard Checkout modal
    RZP-->>FE: payment_id + signature
    FE->>BE: POST /api/orders/razorpay/verify
    BE->>BE: Verify HMAC-SHA256 signature
    BE->>RZP: Fetch live payment (confirm captured, amount, currency)
    BE->>DB: Mark paid / Confirmed + clear cart (idempotent)
    BE-->>User: Queue confirmation email (once)
    BE-->>FE: 200 Order Confirmed
  end
```

- **Cancellation / Expiry:** Failed or cancelled Razorpay payments release reserved stock exactly once (`stockReleased: false → true`). A 60-second background sweeper releases expired unpaid reservations automatically.
- **Reconciliation & Webhooks:** `POST /api/orders/:id/reconcile` recovers interrupted payments. `POST /api/payments/razorpay/webhook` verifies `X-Razorpay-Signature` against the raw body and deduplicates events via `PaymentEvent`.
- **Admin Order Updates:** Marking a COD order `Delivered` auto-settles `paymentStatus` to `paid`; cancelling restores stock once, cancels pending payment, blocks reopening (`409`), and logs every change in the `Payment` audit trail (`source: "admin_update"`).

### 5. ShopSmart AI Shopping Assistant Flow (Rufus-Style)

```mermaid
flowchart TD
  Q["User Question in Chat Drawer"] --> RL["Per-IP Rate Limit (20 req/min)"]
  RL --> Intent["Fast Local Parser (<1ms) or Gemini JSON Extractor"]
  Intent --> G{"Intent?"}
  G -- "product_search" --> DB1["Query live MongoDB Products & in-stock variants"]
  G -- "product_qa" --> DB2["Load current /products/:slug & all variants"]
  G -- "order_lookup" --> DB3["Optional client cookie -> fetch user's last 5 orders"]
  G -- "policy_qa" --> Pol["Verified ShopSmart delivery/COD/cancel policies"]
  DB1 & DB2 & DB3 & Pol --> Reply["Gemini 3.5 Flash Lite (4.5s timeout, cached model)"]
  Reply -- "Success" --> Out["{ reply, products[], quickReplies[], mode: gemini }"]
  Reply -- "Rate-limit / timeout" --> FB["Deterministic MongoDB Reply (mode: fallback)"]
```

- Zero hallucinated prices or products — all cards link straight to live `/products/:slug` items.
- Uses `data-lenis-prevent` and body scroll lock so scrolling inside the drawer never scrolls the background page.

---

## API Overview

### Auth & Profile (`/api/auth`, `/api/users`)
- `POST /api/auth/signup/request-otp` · `POST /api/auth/signup/resend-otp` · `POST /api/auth/signup/verify-otp`
- `POST /api/auth/login` (accepts optional `portal: "client" | "admin"`) · `POST /api/auth/logout` · `GET /api/auth/me`
- `POST /api/auth/forgot-password/request-otp` · `POST /api/auth/forgot-password/reset`
- `GET /api/users/me` · `PATCH /api/users/me` · `PATCH /api/users/me/password`

### Catalog, Wishlist & Cart
- `GET /api/products` (`gender`, `category`, `subcategory`, `search`, `sort`, `page`, `limit`, `featured`, `trending`, `newArrival`)
- `GET /api/products/:identifier` (by `_id`, `slug`, or `sku`)
- `GET /api/wishlist` · `POST /api/wishlist/:productId` · `DELETE /api/wishlist/:productId`
- `GET /api/cart` · `POST /api/cart/items` · `PATCH /api/cart/items/:variantId` · `DELETE /api/cart/items/:variantId` · `DELETE /api/cart`

### Addresses, Orders, Payments & AI
- `GET/POST /api/addresses` · `PATCH/DELETE /api/addresses/:id` · `PATCH /api/addresses/:id/default`
- `GET /api/orders/checkout-quote` · `POST /api/orders/cod`
- `POST /api/orders/razorpay/create` · `POST /api/orders/razorpay/verify` · `POST /api/orders/razorpay/fail`
- `POST /api/payments/razorpay/webhook` *(raw JSON body)*
- `GET /api/orders` · `GET /api/orders/:id` · `POST /api/orders/:id/reconcile` · `POST /api/orders/:id/cancel`
- `POST /api/ai/chat`

### Admin API (`/api/admin/*` — strictly `requireRole("admin")`)
- `GET /api/admin/overview`
- `GET/POST /api/admin/products` · `GET/PATCH /api/admin/products/:id` · `PATCH /api/admin/products/:id/status`
- `GET /api/admin/inventory/low-stock` · `PATCH /api/admin/inventory/variant`
- `GET /api/admin/orders` · `GET /api/admin/orders/:id` · `PATCH /api/admin/orders/:id/status`
- `GET /api/admin/users` · `GET /api/admin/payments`

---

## Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your values (never commit `.env`):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/shopsmart
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

# Brevo SMTP (OTP, Password Reset & Order Confirmation Emails)
BREVO_SMTP_HOST=smtp-relay.brevo.com
BREVO_SMTP_PORT=587
BREVO_SMTP_USER=your_brevo_smtp_login
BREVO_SMTP_PASS=your_brevo_smtp_key
EMAIL_FROM=your_verified_brevo_sender_email
EMAIL_FROM_NAME=ShopSmart

# Razorpay Test Mode ONLY (rzp_live_* keys are blocked by code)
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=optional_webhook_secret

# Google Gemini Free Tier (ShopSmart AI)
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

For `client/` and `admin/` in production, set:

```env
VITE_API_URL=https://your-server-domain.com/api
```

---

## Local Setup & Scripts

### 1. Install Dependencies
```powershell
npm --prefix server install
npm --prefix client install
npm --prefix admin install
```

### 2. Seed Demo Products & Migrate Variants (Development DB)
```powershell
cd server
npm run seed:products:dry      # Preview 65 demo products
npm run seed:products          # Insert idempotently into dev DB
npm run migrate:variants:dry   # Preview 265 demo variants
npm run migrate:variants       # Non-destructive migration
```

### 3. Create or Reset an Admin Account (PowerShell)
```powershell
cd server
$env:ADMIN_NAME="ShopSmart Admin"
$env:ADMIN_EMAIL="admin@shopsmart.com"
$env:ADMIN_PASSWORD="YourStrongPassword123!"
npm run create:admin
Remove-Item Env:ADMIN_PASSWORD
```

- Promote an existing user: `npm run create:admin -- --promote`
- Reset an existing admin's password: `npm run create:admin -- --reset-password`

### 4. Run All Three Apps
Open three terminals:
```powershell
npm --prefix server run dev    # API  -> http://localhost:5000
npm --prefix client run dev    # Shop -> http://localhost:5173
npm --prefix admin run dev     # Admin -> http://localhost:5174
```

### 5. Build & Typecheck
```powershell
npm --prefix server run build
npm --prefix server run typecheck
npm --prefix client run build
npm --prefix client run lint
npm --prefix admin run build
```

---

## Deployment Checklist

1. **MongoDB Atlas:** Provision a cluster and set `MONGO_URI`.
2. **Backend (`server/` → Render / Railway):**
   - Build: `npm run build` · Start: `npm start`
   - Set all env vars above with `NODE_ENV=production` (automatically enables `secure: true` + `sameSite: "none"` cookies).
   - Set `CLIENT_URL` and `ADMIN_URL` to your deployed HTTPS frontend URLs.
3. **Frontend (`client/` & `admin/` → Vercel / Netlify):**
   - Deploy each folder as a separate project with `VITE_API_URL=https://your-api-url/api`.
   - Build: `npm run build` · Output directory: `dist`.
   - Add an SPA rewrite (`vercel.json`) so refreshing nested routes (`/orders`, `/products/:slug`, etc.) returns `index.html`:
     ```json
     { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
     ```

---

## Security Notes
- Passwords and OTPs are hashed with `bcryptjs` and never returned in API responses.
- `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `GEMINI_API_KEY`, and `BREVO_SMTP_PASS` stay strictly on the server.
- Razorpay integration rejects `rzp_live_*` keys so accidental real charges cannot occur during testing.
- All prices, discounts, shipping charges, and variant stock checks are enforced strictly on the backend.
- Client and Admin use isolated HttpOnly cookies (`shopsmart_client_token` / `shopsmart_admin_token`).
