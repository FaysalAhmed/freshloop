# ADR-0001: Frontend Stack and Static Storefront Data Layer

| Field | Value |
| :--- | :--- |
| **Status** | Accepted |
| **Date** | 2026-12-05 |
| **Scope** | `frontend/` static grocery storefront |

---

## Context

FreshLoop needs a mobile-first, personalized grocery storefront built with React and TypeScript that renders server-driven page configurations, supports product discovery and basket management, and can later connect to a stateful Go backend API without rewriting UI components or domain logic.

For the initial storefront milestone, the application runs purely on the client using static JSON datasets and browser `localStorage` persistence.

## Decisions

1. **Monorepo `frontend/` Layout with Vite + React 19 + TypeScript (Strict Mode)**
   - Place the storefront application under `frontend/` so a future `backend/` Go service can live cleanly alongside it.
   - Use Vite for fast local development, minimal dependency overhead, and clean production bundling.
   - Enable `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, and `noUncheckedIndexedAccess` in `tsconfig.app.json`.

2. **Styling with CSS Tokens and CSS Modules**
   - Define design tokens (`src/styles/tokens.css`) and base styles (`src/styles/global.css`) using native CSS custom properties.
   - Scope component styles via CSS Modules (`*.module.css`) with zero runtime CSS-in-JS overhead and full compatibility with a strict Content Security Policy (`style-src 'self'`).
   - Inject the strict CSP `<meta>` tag during `vite build` via a Vite HTML plugin so development HMR stays ergonomic while production builds disallow inline scripts and external origins.

3. **Testing with Vitest + React Testing Library**
   - Run fast unit and integration tests in `jsdom` via Vitest (`npm test`) covering pure domain rules, `localStorage` corruption recovery, server-driven section rendering, and end-to-end storefront flows.

4. **Integer-Cents Monetary Representation (`EUR`)**
   - Store all product prices, offer prices, line totals, savings, and subtotals as integer minor units (`price_cents`) to eliminate floating-point rounding drift, formatting only at presentation boundaries via `Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })`.

5. **Strict DTO vs. Domain Separation Behind `StorefrontService`**
   - Keep raw server-shaped JSON contracts in `src/contracts/` (`snake_case` DTOs) separate from normalized UI domain types in `src/domain/` (`camelCase`).
   - Isolate data fetching and checkout simulation behind the `StorefrontService` interface (`src/services/storefrontService.ts`), so swapping the static JSON implementation for HTTP `fetch` calls to a Go backend requires no changes to React components or domain reducers.

6. **Static Persistence, Slide-Over Cart Sidebar & URL-Based Audience Context**
   - Persist basket line items (`productId`, `quantity`) under `freshloop.basket.v1` in `localStorage` (`src/services/basketStorage.ts`), validating schema on read and recovering safely from corrupted or invalid entries.
   - Keep the basket hidden by default across all viewports and open it on demand as a right-hand slide-over sidebar (`BasketDrawer`, paired with a sticky mobile summary bar below `1024px`), with `Home` and `Browse groceries` (`?view=catalog`) separated in primary navigation.
   - Resolve `new_customer`, `frequent_shopper`, and `student` audience contexts via the `?audience=` URL query parameter (with no header dropdown), preserving basket state across contexts and views.

## Consequences

- **Positive:** Zero backend runtime required to evaluate the storefront; clean migration path to a Go API; deterministic, fast unit/integration tests; strict CSP compliance in production builds.
- **Trade-off:** Basket persistence and checkout confirmation are local to the browser until the Go backend is introduced; inventory and pricing authority live in static fixtures (`src/data/`).
