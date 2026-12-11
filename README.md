# Maison Lumière · Bridal & Boutique

A complete, production-ready **e-commerce web application** for a Bridal & Women's
Casual Wear boutique. Customers browse two collections, see real-time
per-size/color stock, add to a slide-out cart with promo codes and live totals,
check out through a multi-step flow, and track their order. A boutique manager
logs in to manage inventory, orders, and bridal fitting appointments.

Built with a **React + Vite + Tailwind CSS** frontend (elegant editorial
aesthetic — serif headings, warm neutrals, Lucide icons) and a
**Node.js + Express + SQLite** backend so it runs entirely locally — no cloud
database or external credentials required.

---

## Features

### Storefront
- **Dual collections.**
  - **Bridal Collection** — wedding gowns, bridesmaid dresses, and bridal
    accessories, filterable by silhouette, fabric, color, size, and price.
    Includes a **Book a Bridal Fitting Appointment** scheduler modal.
  - **Women's Casual Wear** — dresses, tops, sets, and loungewear, filterable by
    category, size, color, and availability.
- **Real-time stock per variant.** Stock is tracked per size × color. Product
  cards and detail pages show badges: *In Stock (n left)*, *Low Stock — Only n
  left*, or *Out of Stock*. Selecting a size/color queries live availability and
  caps the quantity selector.
- **Slide-out shopping cart** with quantity adjustments, size/color details,
  promo-code support, free-shipping progress bar, shipping-vs-pickup toggle, and
  live subtotal / tax / shipping / total calculation.
- **Multi-step checkout** — Delivery (ship or pickup + address), Customer
  details, simulated Payment — that validates each step, **deducts stock
  atomically**, blocks out-of-stock variants, and generates an Order
  Confirmation with a unique order ID (`BB-######`).
- **Order Tracking** — customers enter order ID + email to see a fulfillment
  timeline (Processing → Tailoring/Preparing → Shipped → Ready for Pickup).

### Admin / Boutique Manager Dashboard
- **Inventory Manager** — add/edit/delete products, set prices, assign images,
  and edit per-size/color stock in a variant editor. Soft-delete (deactivate)
  keeps history intact.
- **Order Management** — view all orders, expand to inspect customer details and
  the exact sizes/colors ordered, and update fulfillment status.
- **Bridal Appointments** — view and manage upcoming fitting bookings (bride's
  name, contact, date, time, preferred dress styles) and confirm / complete /
  cancel them.
- **Dashboard** — product/variant counts, total orders, revenue, pending
  fittings, recent orders, and upcoming appointments.

### Cross-cutting
- Admin auth via HMAC-signed bearer tokens with one-click **Demo Admin Login**.
- Pre-seeded mock data on first run: 1 admin, 10 bridal + 10 casual products,
  115 size/color variants, 3 promo codes, 3 sample orders, and 3 fitting
  appointments.

---

## Tech stack

| Layer        | Technology                                       |
| ------------ | ------------------------------------------------ |
| Frontend     | React 18, Vite 5, Tailwind CSS 3, Lucide React   |
| Backend      | Node.js, Express 4                               |
| Database     | SQLite via `better-sqlite3`                       |
| Auth         | Custom HMAC-signed bearer tokens (admin)         |
| Dev tooling  | `concurrently` (run server + client together)    |

---

## Project structure

```
bridal-boutique-app/
├── package.json            # root: install:all / dev / build scripts
├── README.md
├── .gitignore
├── client/                 # React + Vite + Tailwind frontend
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/products/   # 20 elegant placeholder product SVGs
│   └── src/
│       ├── main.jsx
│       ├── App.jsx            # storefront router
│       ├── index.css
│       ├── api/client.js
│       ├── context/           # CartContext, AuthContext
│       ├── utils/             # router.js, format.js
│       ├── components/        # Navbar, CartDrawer, ProductCard, Filters,
│       │                      # FittingModal, Footer, StockBadge, CollectionView,
│       │                      # OrderTimeline, ui
│       └── pages/
│           ├── storefront/    # Home, BridalCollection, CasualCollection,
│           │                  # ProductDetail, Checkout, OrderConfirmation, OrderTracker
│           └── admin/         # AdminApp, AdminLogin, Dashboard,
│                              # InventoryManager, OrderManager, AppointmentsManager
└── server/                # Express + SQLite backend
    ├── package.json
    ├── data/                # SQLite DB file lives here (auto-created)
    └── src/
        ├── index.js           # Express app entry
        ├── db.js              # schema + connection
        ├── seed.js            # mock-data seed script
        ├── middleware/auth.js # admin token create/verify
        └── routes/            # auth, products, orders, appointments, promos
```

---

## Prerequisites

- **Node.js 18+** (tested on Node 20/22/24)
- npm (comes with Node)

`better-sqlite3` ships a native binding. On first install npm may prompt to
allow its install scripts — run `npm install-scripts approve better-sqlite3`
(or `npm rebuild better-sqlite3`) if the binding did not build automatically.

---

## Quick start

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

This installs the root, `server/`, and `client/` dependencies in one go.

Alternatively, install each manually:

```bash
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

### 2. Seed the database

```bash
npm run seed
```

This wipes and recreates the demo data (1 admin, 20 products, 115 variants,
3 promo codes, 3 orders, 3 appointments). Safe to re-run any time.

### 3. Start both servers

```bash
npm run dev
```

This starts the backend (Express on **http://localhost:4001**) and the
frontend (Vite on **http://localhost:5173**) together with interleaved logs.

- Open **http://localhost:5173** for the storefront.
- Visit **http://localhost:5173/admin** (or click **Admin** in the navbar) and
  use **Demo Admin Login**, or sign in manually:

| Role  | Username | Password  |
| ----- | -------- | --------- |
| Admin | `admin`  | `admin123` |

> During development, Vite proxies `/api` and `/images` to the Express server on
> port 4001, so there are no CORS issues.

### Try the customer flow

- Browse the **Bridal Collection** and **Casual Wear**, use the filters.
- Open a product, choose a size/color, and **Add to Cart** (watch the stock
  badge update live).
- Open the cart, apply a promo code (`WELCOME10`, `BRIDE15`, or `FREESHIP`),
  and **Proceed to Checkout**.
- Complete the 3-step checkout. You'll land on an Order Confirmation page with
  your order ID.
- Go to **Track Order** and enter your order ID + email
  (e.g. `BB-100001` + `sarah.miller@example.com`).

---

## Running the parts separately

```bash
npm run server:dev   # backend only
npm run client:dev   # frontend only (backend must also be running)
```

---

## Production build

Build the frontend and serve it from Express:

```bash
cd client && npm run build && cd ..
npm start
```

`npm start` runs `node server/src/index.js`. When the built `client/dist`
folder exists, Express serves it statically and falls back to `index.html`
for client-side routing, so the whole app is served from
**http://localhost:4001** (storefront at `/`, admin at `/admin`).

---

## API overview

All routes are under `/api`. Public storefront routes (products list/detail,
variant stock, place order, track order, book appointment, validate promo) need
no auth. Admin routes require an `Authorization: Bearer <token>` header.

| Method | Endpoint                          | Auth    | Description                                        |
| ------ | --------------------------------- | ------- | -------------------------------------------------- |
| POST   | `/auth/login`                     | –       | Admin login → token                                |
| GET    | `/auth/me`                        | admin   | Current admin profile                              |
| GET    | `/products?type=&category=…`      | –       | List/filter products (with variants + stock)       |
| GET    | `/products/facets?type=`          | –       | Distinct filter values for a collection            |
| GET    | `/products/:id`                   | –       | Single product with variants                       |
| GET    | `/products/:id/stock?size=&color=`| –       | Live stock for one variant                         |
| POST   | `/products`                       | admin   | Create product + variants                          |
| PUT    | `/products/:id`                   | admin   | Update product fields                              |
| PUT    | `/products/:id/variants`          | admin   | Replace all variants                               |
| PATCH  | `/products/:id/stock`             | admin   | Set a single variant's stock                       |
| DELETE | `/products/:id`                   | admin   | Soft-delete (deactivate) a product                 |
| POST   | `/orders`                         | –       | Place an order (validates + deducts stock)         |
| GET    | `/orders/track?order_number=&email=` | –    | Customer order lookup                              |
| GET    | `/orders?status=`                 | admin   | List all orders with items                         |
| GET    | `/orders/:id`                     | admin   | Single order with items                            |
| PATCH  | `/orders/:id/status`              | admin   | Update fulfillment status                          |
| POST   | `/appointments`                   | –       | Book a bridal fitting                              |
| GET    | `/appointments?status=`           | admin   | List appointments                                  |
| PATCH  | `/appointments/:id/status`        | admin   | Confirm / complete / cancel                        |
| POST   | `/promos/validate`                | –       | Validate a promo code against a subtotal           |
| GET    | `/promos`                         | admin   | List promo codes                                   |

A health check is available at `GET /api/health`.

---

## Database

- The SQLite database file is created automatically at
  `server/data/boutique.db` on first run.
- The schema is applied idempotently on every server start
  (`CREATE TABLE IF NOT EXISTS`), so no separate migration step is needed.
- **Stock is stored per variant** (`product_variants` = product × size × color).
  Placing an order validates each line item's variant and decrements stock
  inside a single transaction, so concurrent orders cannot oversell.
- To reset all data, re-run `npm run seed`. To start completely fresh, delete
  `server/data/boutique.db` and restart the server (then seed).

---

## Notes & assumptions

- **Auth is intentionally simple** (HMAC-signed tokens, plaintext demo
  passwords). For a real deployment, add password hashing (`bcrypt`), HTTPS,
  and rotate `AUTH_SECRET`.
- **Payment is simulated** — no real card is charged. Wire in Stripe/PayPal for
  production.
- **Promo codes** (seeded): `WELCOME10` (10% off), `BRIDE15` (15% off),
  `FREESHIP` ($15 off, effectively free shipping on most orders).
- **Tax** is a flat 8% on the discounted subtotal. **Shipping** is $12 flat for
  shipped orders, free over $250, and $0 for boutique pickup.
- The frontend uses a lightweight History-API router (no `react-router`
  dependency) to keep the dependency surface small.
- Product images are generated elegant SVG placeholders (no external assets);
  replace `image_url` with real photos in the Inventory Manager when ready.

---

## Troubleshooting

- **`better-sqlite3` native binding errors** — run
  `cd server && npm rebuild better-sqlite3`. Ensure Node 18+ is installed.
- **Port already in use** — backend uses 4001, dev frontend uses 5173. Change
  via `PORT=…` env var (server) or in `vite.config.js` (client).
- **`/api` returns 404 in dev** — make sure Express is running on 4001 (Vite
  proxies to it). Check the combined logs from `npm run dev`.
- **Admin login fails** — the seed script must have run at least once.
  Run `npm run seed`.

---

## License

MIT — provided as-is for demonstration and educational use.
