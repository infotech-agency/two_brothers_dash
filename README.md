# Cooktech Admin Dashboard

Admin dashboard for Cooktech Kitchen Industry, a commercial kitchen equipment
store. It talks directly to the existing Express backend — the backend, its
database, and its API contracts are unchanged.

## Stack

- React (JavaScript / JSX) + Vite
- React Router
- Tailwind CSS
- Lucide icons

## Setup

```bash
npm install
cp .env.example .env
# edit .env: point VITE_API_BASE_URL at your Express server
npm run dev
```

### Configure the backend origin

`VITE_API_BASE_URL` is the base URL of the Express backend **without** the
`/api` suffix, e.g. `http://localhost:4000`. Each API call in this app already
adds `/api` exactly once.

### CORS

The dashboard is a separate browser origin. Add this app's origin (for example
`http://localhost:5173` when running locally, or your deployed preview URL) to
the backend's `CLIENT_URL` CORS allowlist so browsers can call the API from it.

### Sign in

Sign in with the admin email and password created by the backend seed script
(see the `adminEmail` / `adminPassword` variables in `api.http`). There is no
sign-up flow; the session lives in the browser tab's session storage.

## Features

- **Overview** — total sales, paid orders, pending payments, customers,
  products, low stock; sales chart with 7-day / 30-day / 12-month ranges; top
  products; recent paid orders.
- **Orders** — filters for payment status, order status, delivery vs
  self-pickup, date range, and search, with server-side pagination; full order
  detail with Razorpay IDs, addresses, GSTIN, and inventory-issue alerts;
  fulfillment status updates with courier and tracking fields for delivery
  orders. Status changes never issue refunds.
- **Products** — full CRUD with search, category filter, and pagination;
  up to 5 images (JPG/PNG/WebP, 5 MB each) with preview, add, and remove-on-save;
  specifications, dimensions, material, capacity, power, and active toggle.
- **Categories** — full CRUD with optional image; deletion is blocked by the
  backend when a category still has products (the message is shown).
- **Customers** — everyone with a paid order (guests and registered), with
  search, pagination, and per-customer order history.

All money is shown in INR and timestamps use Asia/Kolkata.

## Build

```bash
npm run build
npm run preview
```
