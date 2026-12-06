# FreshLoop — Personalized Grocery Storefront

**FreshLoop** is a mobile-first, personalized grocery storefront built with **React**, **TypeScript**, **Vite**, and **CSS Modules**. This static version is driven by local JSON page configurations and catalog data behind an async service boundary (`StorefrontService`), with `localStorage` basket persistence.

---

## Quick Start

> **Prerequisite:** Node.js `v20+` (verified on `v22.23.4`) and `npm` (`v10.9.9`).

```powershell
cd frontend
npm install
npm run dev
```

### Verification Commands

Run inside `frontend/`:

| Command | Purpose |
| :--- | :--- |
| `npm run typecheck` | Run TypeScript compiler checks (`tsc -b --noEmit`) |
| `npm run lint` | Run ESLint across `src/` |
| `npm test` | Run Vitest unit & integration test suite (`vitest run`) |
| `npm run build` | Typecheck and produce CSP-hardened production bundle in `dist/` |
| `npm run preview` | Preview the production build locally |

### Running with Podman Compose

Run from the repository root (`compose.yaml`):

```powershell
# Start Podman machine on Windows/macOS (if not already running)
podman machine start

# Production-like rootless Nginx build on http://localhost:8080
podman compose up --build

# Hot-reload Vite dev server on http://localhost:5173
podman compose --profile dev up frontend-dev

# Stop containers
podman compose down
```

---

## Architecture Overview

```text
frontend/src/
├── contracts/     # Raw JSON / future API DTOs (snake_case)
├── data/          # Static catalog (16 products) & audience page configs
├── domain/        # Normalized UI models, pure basket reducer, filter/sort & money math
├── services/      # StorefrontService (static async adapter) & resilient localStorage persistence
├── hooks/         # Non-blocking data loading (AbortController), basket state, and modal focus trap
├── components/
│   ├── common/    # Inline SVG ProductIllustration, QuantityStepper, StatusBanner
│   ├── layout/    # Sticky Header with primary Home / Browse groceries menu and basket sidebar trigger
│   ├── storefront/# Server-driven SectionRenderer, PromoBanner, CategoryNav, ProductShelf, ProductCard
│   ├── catalog/   # Dedicated Browse groceries view (`?view=catalog`) with search, filter, and sort
│   ├── basket/    # Slide-over BasketDrawer sidebar, BasketPanel, and MobileBasketBar
│   └── checkout/  # Accessible CheckoutModal (summary validation & order confirmation)
└── styles/        # Design tokens & global base styles
```

Key architectural boundaries:
- **DTO vs. Domain Separation:** Raw payloads in `src/contracts/` are mapped into strongly typed UI models in `src/domain/` before components consume them.
- **Backend-Ready Service Boundary:** `useStorefrontData` and `CheckoutModal` depend on the `StorefrontService` interface (`getPageConfig`, `getCatalog`, `submitCheckout`), making the planned Go backend integration a drop-in adapter swap.
- **Integer-Cents Pricing:** All monetary values use integer cents (`EUR`) with pure selectors for line totals, offer savings, and subtotals.

---

## Server-Driven Configuration Approach

Each audience configuration (`src/data/pageConfigs.json`) defines `page`, `audience`, and an ordered `sections` array. `SectionRenderer` renders sections in the exact order provided:

- `banner`: Promotional hero banner with optional category deep-link CTA into the `Browse groceries` view.
- `category_navigation`: Accessible aisle pills that apply the chosen category and navigate to `Browse groceries` (`?view=catalog`).
- `recommended` / `recently_ordered` / `product_collection`: Curated product shelves resolved against the catalog.

**Resilience:**
- Unrecognized section `type` values map to `type: 'unknown'` and are safely skipped without crashing sibling sections.
- Missing or invalid `product_ids` inside a collection are ignored gracefully; empty shelves are omitted.
- Non-blocking loading and error banners (with retry) keep the header navigation and restored basket interactive.

---

## Personalization Approach

Three audience contexts are supported out of the box via the `?audience=<context>` URL query parameter (keeping the header clean with no context dropdown):

1. `new_customer` — Welcome banner, aisle navigation, starter essentials, and fresh produce/bakery picks.
2. `frequent_shopper` — Weekly restock banner, **Recently Ordered & Staples** prioritized above aisle navigation, and pantry/bulk savers.
3. `student` — Budget value banner, aisle navigation, under-€4 budget picks, and quick meals/study snacks.

Changing the audience context updates storefront sections immediately while **preserving the shopper's basket** across contexts and between `Home` and `Browse groceries` views. In production, the query parameter can be replaced by server-side audience resolution from an authenticated session, customer segment cookie, or edge personalization header without changing storefront rendering components.

---

## Trade-offs, Omissions & Next Steps

- **Static Data Layer (Intentional):** No Go backend or database is wired yet per the current static storefront scope; `StorefrontService` uses local JSON + `localStorage` with a small async delay to exercise real loading/cancellation paths.
- **Deliberately Omitted:** Real payment processing, user authentication/OAuth, multi-page product detail routes, and server-side stock reservation.
- **Next Steps:**
  1. Replace `createStaticStorefrontService` with an HTTP client targeting the stateful Go API and relational DB.
  2. Persist anonymous basket sessions and submitted orders server-side.
  3. Add end-to-end Playwright viewport tests across `320px`, `768px`, and `1280px`.
