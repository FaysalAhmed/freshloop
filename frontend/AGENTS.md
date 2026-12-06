# frontend/AGENTS.md — FreshLoop Frontend Guide

This file defines architecture, UX, accessibility, and command rules for the **FreshLoop** React + TypeScript storefront under [`frontend/`](./). For repository-wide guardrails (Git workflow, no-auto-commit, post-chat doc updates), see the root [`AGENTS.md`](../AGENTS.md).

---

## 1. Stack & Commands

- **Stack:** React 19, TypeScript (strict mode), Vite, CSS Modules, Vitest + React Testing Library (see [ADR-0001](../doc/architecture/adrs/0001-frontend-stack-and-static-data-layer.md)).
- **Commands (run inside `frontend/`):**
  - `npm run dev` — Start Vite dev server
  - `npm run typecheck` — Run TypeScript compiler checks (`tsc -b --noEmit`)
  - `npm run lint` — Run ESLint (`eslint .`)
  - `npm test` — Run Vitest unit & integration suite (`vitest run`)
  - `npm run build` — Typecheck and build CSP-hardened production bundle in `dist/` (`tsc -b && vite build`)
- **Containerized Run:** Use [`compose.yaml`](../compose.yaml) from repo root (`podman compose up --build` or `podman compose --profile dev up frontend-dev`).

---

## 2. Architecture & Data Boundaries

- **Strict TypeScript & Reuse:** Keep `strict: true` and build small, reusable, well-typed components.
- **DTO vs. Domain Separation:** Keep raw JSON/API DTOs in [`src/contracts/`](./src/contracts/) (`snake_case`) strictly separate from normalized UI models and pure domain logic in [`src/domain/`](./src/domain/) (`camelCase`).
- **Service & Storage Isolation:** Keep data fetching behind [`StorefrontService`](./src/services/storefrontService.ts), browser persistence in [`basketStorage.ts`](./src/services/basketStorage.ts) (with safe recovery from corrupted/invalid entries), and async state hooks in [`src/hooks/`](./src/hooks/) separate from presentation components.
- **Integer-Cents Pricing:** Represent all prices, discounts, line totals, and subtotals as integer minor units (`EUR`), formatting only at presentation boundaries via [`money.ts`](./src/domain/money.ts).
- **Server-Driven UI (SDUI):**
  - Render configured sections (`banner`, `recommended` / `recently_ordered`, `category_navigation`, `product_collection`) in the exact order returned by the active configuration.
  - Handle unknown section `type` values and missing/invalid `productId` references gracefully without throwing or breaking sibling sections.
- **Navigation & Personalization:**
  - Keep `Home` (personalized SDUI sections) and `Browse groceries` (`?view=catalog`) as separate top-level views; Home category pills and banner CTAs navigate cleanly into `Browse groceries`.
  - Resolve `new_customer`, `frequent_shopper`, and `student` contexts via the `?audience=` URL query parameter (no header context dropdown).
  - Preserve basket state across audience context switches and view transitions.
- **Non-Blocking States:** Surface non-blocking loading indicators and recoverable error states (`Retry`) so requests never freeze header navigation or a restored basket.

---

## 3. Mobile-First UX, Accessibility & Security

- **Mobile-First Responsive Layout:** Design for narrow mobile viewports (`320px–480px` baseline) and progressively enhance via `min-width` breakpoints (`560px+`, `768px+`, `1024px+`).
- **Touch & Layout Ergonomics:**
  - Minimum `44×44px` interactive tap targets, no hover-only critical controls, and zero unintended horizontal overflow.
  - Keep the basket hidden by default across all viewports; open it on demand as a right-hand slide-over sidebar drawer (`BasketDrawer`), paired with a sticky mobile summary bar (`MobileBasketBar`) below `1024px`.
- **Accessibility (WCAG 2.1 AA Mindset):**
  - Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) and proper heading hierarchy (single `<h1>` per active view).
  - Explicit accessible labels (`<label>`, `aria-label`, `aria-describedby`, `aria-current="page"`) on all inputs, quantity steppers, nav items, and icon buttons.
  - Full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape` for drawers/modals), modal focus trapping and trigger restoration via [`useDialogFocus.ts`](./src/hooks/useDialogFocus.ts), skip-link target `<main tabIndex={-1}>`, and visible `:focus-visible` outlines.
  - `aria-live="polite"` announcements for basket updates, filter result counts, and checkout confirmation.
- **CSP & Asset Rules:** Build-time CSP is injected by [`vite.config.ts`](./vite.config.ts) (matching [`nginx.conf`](./nginx.conf)); avoid inline scripts, inline `style=` attributes, external URLs, and copyrighted third-party brand assets.
