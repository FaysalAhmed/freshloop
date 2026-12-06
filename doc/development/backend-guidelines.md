# Backend Guidelines (Go + Relational Database)

> **Current Status:** The Go backend (`backend/`, `go.mod`) has not been initialized yet. Router (`net/http` vs. `chi`), database engine (SQLite vs. PostgreSQL), migrations, and anonymous basket session details will be finalized in `ADR-0002` before implementation.

---

## 1. Architecture & Layering

- **Layered Structure:** Organize `backend/` cleanly into `handler -> service -> repository` layers:
  - **Handlers:** HTTP request decoding, validation, status codes, and explicit JSON/error serialization.
  - **Services:** Domain rules, basket/checkout invariants, and transaction coordination.
  - **Repositories:** Parameterized SQL queries and relational database persistence.
- **Lean Dependencies:** Keep third-party dependencies minimal; prefer the Go standard library (`net/http`, `database/sql`, `encoding/json`) where practical unless an ADR specifies otherwise.

---

## 2. Server-Side Business Invariants

Enforce all core storefront invariants on the backend in addition to frontend UI guards:

- **Quantity Bounds:** Reject negative quantities (`quantity >= 0`); decrementing an item at quantity `1` removes the line item cleanly.
- **Stock Enforcement:** Block adding or increasing quantities for `out_of_stock` products with structured validation errors (`400` / `409`).
- **Authoritative Pricing:** Compute line totals, offer discounts, and basket subtotals server-side in integer minor units (`cents`) from persisted catalog prices.
- **Checkout Handoff:**
  - Validate that the basket contains at least one in-stock item before checkout.
  - Persist submitted orders transactionally (order record + itemized snapshot + confirmation reference) and clear/transition the active basket.
- **Unknown Audience / Stale Basket Recovery:** Fall back safely or return clear `404` responses so the frontend can recover cleanly without crashing.

---

## 3. Migrations, Seed Data & Security

- **Reproducible Migrations & Seeding:** Keep local database migrations and deterministic seed scripts repeatable, providing at least **12 grocery products** across multiple categories (including in-stock, out-of-stock, and discounted items) plus audience-specific page configurations (`new_customer`, `frequent_shopper`, `student`).
- **Security Baseline:**
  - Parameterized SQL queries only (zero string-interpolated queries).
  - Explicit CORS and security headers matching [`compose.yaml`](../../compose.yaml) / [`nginx.conf`](../../frontend/nginx.conf).
  - Expose `/healthz` for container healthchecks.
  - Never commit secrets, credentials, or private endpoints.
