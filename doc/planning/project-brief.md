# Project Brief: FreshLoop — Personalized Grocery Storefront

| Field | Value |
| :--- | :--- |
| **Project** | FreshLoop — Personalized Grocery Storefront |
| **Status** | Approved |
| **Platform** | Mobile-first web application (progressively enhanced for tablet & desktop) |
| **Backend** | Stateful Go API with relational database persistence (e.g., SQLite / PostgreSQL) |
| **Source Brief** | [`take-home-project.md`](../../take-home-project.md) |

---

## 1. Background & Problem Statement

Customers need a fast, convenient way to browse groceries and place repeat orders. At the same time, business teams need to update promotions, campaigns, and homepage sections dynamically without waiting for frontend releases—while keeping core navigation, shared UI components, and the checkout experience consistent.

This project focuses on turning an ambiguous product problem into a practical, maintainable **mobile-first React + TypeScript** frontend paired with a **stateful Go backend service** and relational database—powering live server-driven page configuration, persisted product catalog data, server-side baskets, and recorded checkout handoffs—while clearly communicating architectural and product trade-offs.

---

## 2. Product Goals

Create a customer-facing storefront experience that enables a shopper to quickly:

1. Understand current promotions and shopping suggestions.
2. Discover relevant products.
3. Add products to a basket.
4. Adjust quantities in the basket.
5. Complete the checkout handoff.

---

## 3. Target Audiences (Personalization Contexts)

The storefront must adapt to different customer segments by supporting **at least two distinct customer contexts**, such as:

- **New customer**
- **Frequent shopper**
- **Student**

A simple selector or route will allow switching between contexts, requesting the corresponding audience configuration from the Go backend and updating at least one storefront section or product collection. The implementation should also document how this client-selectable context could evolve into a server-resolved authenticated or cookie-based audience segmentation system.

---

## 4. In-Scope Capabilities

### Personalized Storefront
- Mobile-first, responsive homepage driven by live server-driven page configurations served by the Go backend API (including metadata for section `type`, `title`, `subtitle`, and data source or `productIds`).
- Supports at least these server-configured sections:
  - Promotional banner
  - Recently ordered or recommended products section
  - Category navigation section
  - One or more product collections
- Graceful handling of unknown section types without failing or breaking the page.

### Product Discovery
- Database-persisted catalog of **at least 12 products** served via the Go API with: name, image or placeholder, category, price, unit or pack size, stock status, and optional offer or discount.
- Combined browsing and filtering capabilities:
  - Browse products by category
  - Search products by name
  - Sort products by name or price
  - Filter products by availability or category
- Search and filter states must compose cleanly together and display a clear empty-state message when no products match.

### Basket
- Add products to the basket and adjust item quantities.
- Display product name, image or placeholder, price, quantity, and line total.
- Support increasing/decreasing quantities and removing items.
- Enforce quantity bounds (`>= 0`) and block adding out-of-stock products both in the UI and on the Go backend.
- Calculate and display the basket subtotal.
- Persist basket state across page refreshes in the **Go backend database**, linked to an anonymous basket/session identifier stored in `localStorage` (with safe recovery if stale or corrupted).

### Checkout Handoff
- Provide a clearly marked checkout action leading to a summary or confirmation screen.
- Validate both client-side and on the Go backend that the basket contains at least one in-stock item and display the itemized summary and basket total before final confirmation.
- Persist the submitted order in the database via the Go backend and return an order confirmation reference (no real payment processing).

### Engineering & UX Baseline
- Built with a **React + TypeScript** frontend (reusable, typed components) and a **Go** backend API with relational database persistence.
- Strict separation between server response/configuration types and UI component types.
- Separation of data fetching / API client access from presentation components on the frontend, and clean handler/service/repository layering on the Go backend.
- Predictable, testable basket state and derived calculations.
- Mobile-first layout and touch-friendly UX (`>= 44×44px` tap targets, thumb-friendly basket access, zero horizontal overflow) progressively enhanced for tablet and desktop viewports.
- Accessible UI: semantic HTML, accessible labels, keyboard navigation, and visible focus states.
- Non-blocking loading and error states for live Go API requests (storefront configuration, catalog, basket mutations, and checkout).
- Focused unit and integration tests across frontend and Go backend covering:
  - Product filtering and sorting
  - Basket quantity updates, totals, and backend validation/persistence
  - Basket restoration across refreshes
  - Rendering a server-driven section
  - Empty-state or unknown-section handling
  - Order submission persistence

---

## 5. Out of Scope & Constraints

- **No real payment processing** or full account authentication/OAuth (baskets use an anonymous session/basket identifier).
- **No copyrighted brand assets**.
- **No production-ready cloud infrastructure** setup (local development setup with embedded/local DB is sufficient).
- **No secrets, credentials, or private endpoints** committed to the repository.
- **Minimal third-party dependencies** across frontend and Go backend, and adherence to an appropriate Content Security Policy (CSP).

---

## 6. Deliverables

1. **Source repository** link.
2. **Working application** (frontend and Go backend).
3. **Test instructions and test results** covering both the React frontend and the Go backend (with documented commands and meaningful unit/integration tests).
4. **Concise `README.md`** covering:
   - Setup and run instructions (React frontend, Go backend, and database initialization/seeding)
   - Architecture overview
   - Server-driven configuration approach
   - Personalization approach
   - Trade-offs and assumptions
   - Features deliberately omitted due to the timebox
   - Next steps / future improvements

---

## 7. Success & Evaluation Criteria

The solution will be evaluated on:

- Product understanding and prioritization
- React and TypeScript fundamentals
- Clean Go API design, database persistence, and end-to-end data integrity
- Server-driven UI and configuration design
- Component reuse and separation of concerns
- State management and derived values
- Testing and error handling
- Performance awareness
- Mobile-first responsive design and accessibility
- Code quality and maintainability
- Clear communication of trade-offs

---

## 8. Timebox & Guiding Principles

- **Prioritize quality over breadth:** Maintainability, clean abstractions, and product thinking matter more than implementing every possible feature.
- **Document omissions explicitly:** Any features left out to respect the timebox must be documented along with how they would be completed.

---

## 9. Initial Assumptions & Open Decisions

The following decisions are intentionally left open at the brief stage and will be finalized in the PRD, Technical Design, and ADRs:

- **Starter / Build Tooling:** Choice of React + TypeScript setup (e.g., Vite vs. Next.js).
- **Styling Approach:** CSS Modules, Tailwind CSS, or a lightweight component/styling solution compatible with minimal dependencies and CSP.
- **Testing Framework:** Vitest + React Testing Library, Jest, or equivalent setup matching the chosen starter.
- **Seed Catalog & Audience Configuration Definitions:** Exact schema for the 12+ grocery products, promotional banners, and audience-specific configurations (e.g., `student`, `frequent_shopper`, `new_customer`).
- **Database Engine & Migrations:** SQLite (zero-config local file) vs. PostgreSQL (e.g., Docker Compose), plus schema migration and seeding approach.
- **Go HTTP Stack & Data Access:** Standard library `net/http` (Go 1.22+ routing) vs. router library (`chi`, `gin`, etc.), and SQL layer (`database/sql`, `sqlc`, `pgx`, etc.).
- **Basket Session & Persistence Mechanism:** Anonymous basket/session token stored in `localStorage` vs. `HttpOnly` cookie, plus optimistic UI vs. server-confirmed updates.
