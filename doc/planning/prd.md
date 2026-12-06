# Product Requirements Document (PRD): FreshLoop

| Field | Value |
| :--- | :--- |
| **Project** | FreshLoop — Personalized Grocery Storefront |
| **Document Type** | Product Requirements Document (PRD) |
| **Status** | Draft |
| **Platform** | Mobile-first web application (progressively enhanced for tablet & desktop) |
| **Backend** | Stateful Go API with relational database persistence (e.g., SQLite / PostgreSQL) |
| **Related Documents** | [`project-brief.md`](./project-brief.md), [`take-home-project.md`](../../take-home-project.md) |

---

## 1. Overview & Product Objectives

**FreshLoop** is a **mobile-first**, personalized grocery storefront web application built with a **React + TypeScript** frontend and a **stateful Go backend** backed by a relational database (serving server-driven page configurations, persisting the product catalog, managing server-side baskets, and recording submitted orders). It solves two complementary product needs:

1. **Customer Experience:** Give grocery shoppers a fast, intuitive way to view relevant promotions, discover products, manage a persistent basket, and complete repeat or first-time orders.
2. **Merchandising Agility:** Enable business and merchandising teams to update campaigns, section ordering, and curated collections via **server-driven page configuration** without waiting for frontend deployments—while keeping core navigation, shared UI components, and checkout consistent.

### Core Shopper Journey

The storefront must smoothly guide customers through five sequential stages:

1. **Understand** current promotions and personalized shopping suggestions.
2. **Discover** relevant grocery products via browsing, search, filtering, and sorting.
3. **Add** in-stock products to the shopping basket.
4. **Adjust** product quantities or remove items inside the basket.
5. **Complete** the checkout handoff with a validated order summary and confirmation.

---

## 2. Target Personas & Customer Contexts

The application must support **at least two** distinct customer contexts (and will implement **three** to demonstrate flexible audience targeting):

| Context ID | Persona | Primary Shopping Intent | Personalized Storefront Experience |
| :--- | :--- | :--- | :--- |
| `new_customer` | First-time shopper | Exploring FreshLoop's catalog, quality, and welcome offers | Welcome promotional banner, "Popular Starter Essentials" recommended section, and curated onboarding product collections |
| `frequent_shopper` | Repeat weekly customer | Fast restocking of staples and familiar items | Loyalty/weekly-saver promotional banner, "Recently Ordered & Staples" section for quick re-adding, and bulk/pantry collections |
| `student` | Budget-conscious shopper | Affordable, quick-prep meals and snack bundles | Student-savings promotional banner, "Recommended for You" budget picks, and quick-meals/snacks product collections |

### Evolution to Production Personalization

The Go backend already serves audience-specific page configurations based on the requested context. In this version, customer contexts are explicitly selectable client-side (via an accessible context switcher or route parameter sent to the Go API). In production, this selector would be replaced by server-side resolution from authenticated user profiles, order history, or segmentation rules without requiring frontend code changes.

---

## 3. Functional Requirements & Acceptance Criteria

### FR-1: Server-Driven Personalized Storefront

The homepage must be rendered dynamically from a page configuration served by the Go backend API.

- **Configuration Shape:** Must specify `page`, `audience`, and an ordered `sections` array. Each section includes enough metadata to determine its `type`, `title`, `subtitle` (optional), and either a data source or `productIds`.
- **Supported Section Types:**
  - `banner` (Promotional banner)
  - `recommended` / `recently_ordered` (Recently ordered or recommended products)
  - `category_navigation` (Category navigation shortcuts)
  - `product_collection` (Curated collection of products resolved by `productIds` or data source)
- **Unknown Section Resilience:** If the configuration contains an unrecognized section `type`, the UI must handle it gracefully (skip or render a non-breaking fallback/notice in development) without crashing the page.
- **Loading & Error States:** Fetching the configuration or catalog from the Go API must not block unrelated UI interactions (e.g., opening/modifying an already-restored basket) and must surface clear loading and recoverable error states.
- **Mobile-First Presentation:** Sections are designed for narrow mobile viewports first—using a compact promotional hero/banner, horizontally scrollable or wrap-friendly category pills, and vertical/compact product shelves on mobile that progressively expand into multi-column grids on tablet and desktop.

**Acceptance Criteria:**
- Storefront renders sections in the exact order defined by the active configuration returned by the Go API.
- Adding or reordering sections in the backend configuration updates the rendered homepage without changing frontend component logic.
- Injecting an unknown section `type` does not throw an uncaught error or break sibling sections.
- API loading and error states render non-blocking feedback and allow retry on failure.

---

### FR-2: Product Catalog & Discovery

Provide a database-persisted grocery catalog of **at least 12 products** served by the Go backend API with rich, realistic attributes and responsive discovery controls.

- **Product Attributes:**
  - Unique `id`
  - `name`
  - `image` (or accessible SVG/placeholder graphic)
  - `category`
  - `price` (and optional `offer` / `discount` metadata)
  - `unit` or pack size (e.g., `1 L`, `500 g`, `6 pack`)
  - `stockStatus` (e.g., in-stock vs. out-of-stock)
- **Discovery Controls:**
  - Browse/filter by **category** (including via category navigation section or filter controls).
  - **Search** products by name (case-insensitive, whitespace-trimmed).
  - **Filter** products by availability (e.g., "In stock only") and category.
  - **Sort** products by name (A–Z / Z–A) or price (low–high / high–low).
- **Composable State & Empty State:** The Go API supports catalog querying (category, search, availability, sort) and the frontend coordinates combined search, category filter, availability filter, and sort order cleanly to produce deterministic results. When zero products match the combined criteria, display a clear empty-state message with an easy way to clear/reset filters.
- **Mobile Discovery Ergonomics:** Search, filter, and sort controls remain easy to tap and operate without crowding narrow mobile viewports (e.g., stacked or compact filter bar with accessible controls).

**Acceptance Criteria:**
- At least 12 distinct grocery items are seeded and persisted in the database across multiple categories, including both in-stock and out-of-stock items and at least one item with an active offer/discount.
- Applying search + category filter + availability filter + sort simultaneously produces accurate, deterministic results.
- Clicking a category in the Category Navigation section updates the active category filter smoothly.
- Zero-match state clearly communicates why no items are shown and provides a reset action.

---

### FR-3: Basket Management

Shoppers can add products from any storefront collection or catalog grid into a **server-persisted shopping basket** managed by the Go backend database.

- **Line Item Display:** Each basket item displays product name, image or placeholder, unit price (reflecting any applicable offer/price), current quantity, and calculated line total.
- **Quantity Controls:** Users can add items, increment quantity, decrement quantity, or explicitly remove an item via Go API mutations.
- **Boundary Guards:**
  - Enforce `quantity >= 0` on both the frontend UI/state and the Go backend API; decrementing an item at quantity `1` removes it cleanly from the basket.
  - Block out-of-stock additions on both the frontend UI/state (disabled add button with clear indicator/label) and the Go backend API (rejecting invalid mutations with a structured validation error).
- **Subtotal Calculation:** Compute authoritative line totals and basket subtotal on the Go backend using persisted catalog prices/offers, reflected predictably in the frontend UI.
- **Persistence:** Persist basket items in the backend database keyed by an anonymous basket/session identifier stored in `localStorage` (or cookie), automatically restoring the shopper's basket from the Go backend on page refresh while safely recovering from corrupted, missing, or unrecognized stored identifiers.
- **Mobile-First Basket Access:** On mobile, expose a thumb-friendly sticky bottom summary bar or slide-over/bottom-sheet drawer with touch-friendly quantity steppers; progressively enhance to a persistent side panel or drawer on desktop.

**Acceptance Criteria:**
- Adding an existing product increments its quantity rather than duplicating the line item.
- Line totals and basket subtotal update immediately and accurately on every quantity change or removal, matching authoritative backend calculations.
- Out-of-stock items cannot be added via UI controls, client state actions, or direct Go API requests.
- Refreshing the browser restores the exact valid basket state from the Go backend database.

---

### FR-4: Checkout Handoff

Provide a clearly marked checkout entry point from the basket that transitions to a checkout summary and confirmation flow backed by the Go API.

- **Pre-Checkout Validation:** Validate both in the UI and on the Go backend that the basket contains at least one in-stock item (action is disabled or displays a clear validation message requiring at least one item).
- **Order Summary & Persistence:** Before final confirmation, display the itemized basket summary, quantities, and basket total. Submitting the checkout handoff calls the Go backend checkout endpoint, which validates the basket, persists an immutable submitted order record (order ID/reference, itemized snapshot with unit prices/quantities, subtotal, audience context, and timestamp) in the database, resets/transitions the active basket, and returns the confirmation payload (no real payment processing).
- **Confirmation Screen:** Displays the returned order confirmation reference and summary, and provides a way to start a new order / return to shopping.

**Acceptance Criteria:**
- Attempting to trigger checkout with `0` items is prevented in the UI and rejected by the Go backend with clear feedback.
- Summary view matches the active basket's items and subtotal before confirmation.
- Confirming the handoff persists the order in the database, clears/transitions the active basket cleanly, and renders the confirmation view with the order reference.

---

### FR-5: Personalization Context Switching

Provide a simple, accessible context switcher (e.g., header selector or route) allowing evaluation of at least two customer contexts (`new_customer`, `frequent_shopper`, `student`).

- Switching contexts requests that audience's page configuration from the Go backend and updates at least one storefront section or product collection.
- Switching contexts must **preserve** the shopper's persisted server-side basket state.
- The context switcher must remain compact and easily usable within a narrow mobile header without wrapping awkwardly or causing overflow.

**Acceptance Criteria:**
- Selecting a different customer context updates the rendered banner, collections, or section order immediately after configuration load.
- Items already in the basket remain intact across context switches.

---

## 4. Edge Cases & Error Handling Matrix

| Scenario | Expected Behavior |
| :--- | :--- |
| **Unknown section `type` in config** | Skip or render a safe fallback without throwing; sibling sections continue rendering normally. |
| **Missing/invalid `productId` in a section** | Ignore missing IDs gracefully without crashing; render valid products in the collection (or omit empty section). |
| **Page config or catalog load failure (API unreachable / 5xx)** | Show non-blocking inline error state with a retry action; keep header, context switcher, and loaded basket usable. |
| **Zero matching products (search/filter)** | Render accessible empty-state message with a one-click "Reset filters" control. |
| **User attempts to add out-of-stock item** | Prevent addition at UI (disabled control with "Out of stock" label), client state, and Go backend validation (`400`/`409` error response). |
| **User decrements quantity when quantity is `1`** | Remove the line item cleanly from the basket; quantity never becomes `0` or negative. |
| **Corrupted, stale, or unknown `localStorage` basket/session ID** | Catch parse/validation errors or `404` from the Go backend safely, clear the invalid local ID, and initialize a clean basket without crashing. |
| **Basket mutation or checkout API failure** | Surface non-blocking error feedback, keep UI state aligned with the last confirmed server state, and allow retry. |
| **Checkout triggered with an empty basket (or stale out-of-stock item)** | Block progression in the UI and reject on the Go backend before creating an order record. |

---

## 5. Non-Functional Requirements

### Mobile-First Responsive Design
- Built for small mobile screens first (`320px–480px` baseline) and progressively enhanced via `min-width` breakpoints for tablet (`768px+`) and desktop (`1024px+`).
- Touch-first ergonomics: minimum `44×44px` interactive tap targets, no hover-only critical controls, thumb-friendly primary actions (add-to-basket, quantity steppers, basket toggle), and zero unintended horizontal page overflow.
- Mobile performance awareness: lightweight assets/bundle, low layout shift (CLS), and safe viewport handling (`viewport` meta, safe-area awareness for sticky bottom controls).
- Basket remains easily accessible on mobile (sticky summary bar / drawer with item count badge) and progressively enhanced on desktop (persistent side panel or drawer).

### Accessibility (WCAG 2.1 AA Mindset)
- Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) and proper heading hierarchy.
- Accessible labels (`aria-label`, `aria-describedby`, `<label>`) on all form inputs, quantity controls, icon buttons, and context selectors.
- Full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape` for drawers/modals) with clearly visible focus indicators (`:focus-visible`).
- Status announcements (e.g., `aria-live="polite"`) for basket updates, filter result counts, and checkout confirmation where helpful.

### Architecture & Code Quality

- **Frontend (React + TypeScript):**
  - Strict TypeScript mode with reusable, well-typed components.
  - Strict separation between raw API response DTOs and normalized UI component props/domain models.
  - Isolated API client and `localStorage` basket/session persistence away from presentation components.
  - Pure, testable state transitions and derived selectors for basket line totals, item counts, and subtotals.
- **Backend (Go + Relational Database):**
  - Idiomatic Go layered architecture (HTTP handlers, service/domain layer, database repository).
  - Explicit JSON contracts and structured error responses.
  - Parameterized SQL queries, transactional checkout (order creation + basket clear), and deterministic database seeding.

### Performance & Dependencies
- Keep dependencies lean across both frontend and Go backend; adhere to a strict CSP and clean CORS configuration.
- Non-blocking loading states so configuration, catalog, or basket requests do not freeze navigation or unrelated interactions.

### Security & Constraints
- Server-side input validation, parameterized SQL queries, and explicit CORS configuration.
- No real payment processing, full account authentication/OAuth, committed secrets, credentials, or private endpoints.
- No copyrighted third-party brand images or assets.

---

## 6. Out of Scope (Non-Goals)

- Real payment gateway integration, tax/shipping calculation engines, or address verification.
- User registration, login, OAuth, or user account management.
- Production cloud deployment, container orchestration, managed infrastructure, or CI/CD pipelines (local development setup with SQLite or local PostgreSQL is in scope).
- Promo code entry/validation engine or distributed real-time inventory reservation/locking.

---

## 7. Verification & Testing Requirements

Automated tests must cover the highest-value behaviors across both frontend and Go backend:

1. **Product Filtering & Sorting:** Frontend discovery controls and Go API catalog query filtering (combined name search, category filter, availability filter, name/price sorting, and empty-state behavior).
2. **Basket State, Persistence & Derived Totals:** Frontend state/UI and Go service/repository tests covering adding items, incrementing/decrementing, removing items, preventing negative quantities, blocking out-of-stock additions, and authoritative line/subtotal calculations.
3. **Session & Storage Restoration:** Persisting the anonymous basket/session identifier in `localStorage`, restoring the server-persisted basket on refresh, and recovering safely from corrupted or unknown IDs.
4. **Server-Driven Section Rendering & Config API:** Go backend audience configurations and frontend mapping of sections (`banner`, `recommended`, `category_navigation`, `product_collection`) across context switches.
5. **Checkout Handoff & Order Persistence:** Empty-basket and out-of-stock validation, transactional order persistence in the database, confirmation payload/reference, and basket reset.
6. **Resilience & Error Handling:** Graceful handling of unknown section types, empty search results, and recoverable API errors.

---

## 8. Open Decisions (Deferred to Technical Design & ADRs)

The following technical choices will be documented in `doc/architecture/` and `doc/architecture/adrs/`:

- **Framework & Build Setup:** Vite + React + TypeScript vs. Next.js.
- **Styling Approach:** CSS Modules, Tailwind CSS, or plain CSS with design tokens.
- **Test Runner & Libraries:** Vitest + React Testing Library vs. Jest (frontend), plus Go `testing` package / `httptest` conventions.
- **Monetary Representation:** Integer minor units (cents) vs. decimal numbers with rounding helpers.
- **URL Synchronization:** Whether active customer context and discovery filters sync with URL query parameters.
- **Database Engine & Migrations:** SQLite vs. PostgreSQL, migration tool/approach, and deterministic seeding.
- **Go HTTP Stack & Persistence Layer:** `net/http` (Go 1.22+) vs. router framework (`chi`/`gin`), and `database/sql` vs. `sqlc`/`pgx`.
- **Anonymous Basket Session Mechanism:** `localStorage` basket ID (passed via header/URL) vs. `HttpOnly` cookie.
- **Discovery Query Boundary:** Server-side SQL filtering/sorting on catalog endpoints vs. client-side filtering over fetched catalog.
- **Repository Layout & Local Dev Integration:** Monorepo folder layout (e.g., `frontend/` and `backend/`) and Vite dev proxy vs. CORS setup.
