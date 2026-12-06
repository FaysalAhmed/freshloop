# Project Task List: FreshLoop — Personalized Grocery Storefront

| Field | Value |
| :--- | :--- |
| **Project** | FreshLoop — Personalized Grocery Storefront |
| **Status** | Active |
| **Related Documents** | [`project-brief.md`](./project-brief.md), [`prd.md`](./prd.md), [`ADR-0001`](../architecture/adrs/0001-frontend-stack-and-static-data-layer.md) |

---

## Phase 0: Foundation, Planning & Workflow

- [x] Initialize Git repository and PowerShell `.worktrees/` helper ([`scripts/worktree.ps1`](../../scripts/worktree.ps1), [`git-worktree-workflow.md`](../development/git-worktree-workflow.md))
- [x] Draft project brief and Product Requirements Document ([`project-brief.md`](./project-brief.md), [`prd.md`](./prd.md))
- [x] Establish engineering guidelines, no-auto-commit, and post-chat documentation update guardrails, modularized across [`AGENTS.md`](../../AGENTS.md), [`frontend/AGENTS.md`](../../frontend/AGENTS.md), and [`doc/development/`](../development/)
- [x] Record frontend stack and static data layer decision ([`0001-frontend-stack-and-static-data-layer.md`](../architecture/adrs/0001-frontend-stack-and-static-data-layer.md))
- [ ] Review and commit pending planning, Compose, and documentation edits on `main`

---

## Phase 1: Static Mobile-First Storefront (`frontend/`)

- [x] Scaffold Vite + React 19 + TypeScript (strict mode) + CSS Modules + ESLint + Vitest
- [x] Implement DTO contracts (`src/contracts/`) separated from normalized domain models (`src/domain/`)
- [x] Seed static catalog (`16` products across `6` categories with offers and out-of-stock items) and `3` audience page configs (`new_customer`, `frequent_shopper`, `student`)
- [x] Build server-driven `SectionRenderer` supporting `banner`, `category_navigation`, `recommended`, `recently_ordered`, and `product_collection`, with graceful handling for unknown section types and missing product IDs
- [x] Build composable catalog discovery on its own `Browse groceries` navigation menu view (`?view=catalog`) with Home category/banner deep-links, search, category/stock filters, sorting, and empty-state reset
- [x] Build predictable basket reducer/selectors (integer-cents math, `quantity >= 0`, out-of-stock guard) and resilient `localStorage` persistence (`freshloop.basket.v1`)
- [x] Keep the basket hidden by default across all viewports, opening on demand via a right-hand slide-over sidebar drawer (`BasketDrawer` with focus trap & `Escape` dismissal) plus sticky mobile summary bar (`< 1024px`), accessible `CheckoutModal`, and URL-driven `?audience=` personalization (header context dropdown removed)
- [x] Add build-time Content Security Policy (`vite.config.ts`) and inline SVG `ProductIllustration` artwork
- [x] Write and verify `20` unit and integration tests across `6` Vitest suites (including skip-link & modal focus trap/restoration; `typecheck`, `lint`, `test`, `build` passing)
- [ ] Perform live browser responsive & keyboard accessibility audit across `320px`, `768px`, and `1280px` viewports (blocked on `chrome_devtools` MCP `npx` PATH) — [#1](https://github.com/FaysalAhmed/freshloop/issues/1)

---

## Phase 2: Podman Containerization & Local Stack

- [x] Add multi-stage rootless `frontend/Containerfile` (`node:22-alpine` -> `nginxinc/nginx-unprivileged:1.27-alpine`)
- [x] Configure `frontend/nginx.conf` (port `8080`, `/healthz`, CSP/security headers, cache rules) and `frontend/.dockerignore`
- [x] Add Podman-compatible `compose.yaml` (`frontend` hardened read-only runtime + optional `dev` profile `frontend-dev`)
- [x] Validate `compose.yaml` schema (`config` and `--profile dev config`) and document commands in [`README.md`](../../README.md)
- [ ] Start `podman machine` and verify live `podman compose up --build` and `podman compose --profile dev up frontend-dev` — [#2](https://github.com/FaysalAhmed/freshloop/issues/2)
- [ ] Wire `backend` (and `db` if PostgreSQL is selected) services onto the `freshloop` network in `compose.yaml` — [#8](https://github.com/FaysalAhmed/freshloop/issues/8)

---

## Phase 3: Stateful Go Backend & Relational Database (`backend/`)

- [ ] Author ADR-0002 covering Go HTTP router (`net/http` vs. `chi`), database engine (SQLite vs. PostgreSQL), migrations, and anonymous basket session strategy — [#3](https://github.com/FaysalAhmed/freshloop/issues/3)
- [ ] Define REST JSON API contracts and error schemas under `doc/architecture/` — [#3](https://github.com/FaysalAhmed/freshloop/issues/3)
- [ ] Scaffold `backend/` (`go.mod`) with clean `handler -> service -> repository` layering — [#4](https://github.com/FaysalAhmed/freshloop/issues/4)
- [ ] Implement reproducible database migrations and deterministic seed data (`>= 12` grocery products + audience page configs) — [#4](https://github.com/FaysalAhmed/freshloop/issues/4)
- [ ] Implement storefront & catalog endpoints (`GET /api/storefront?audience=...`, `GET /api/catalog`) with search, category, availability, and sort support — [#5](https://github.com/FaysalAhmed/freshloop/issues/5)
- [ ] Implement server-persisted basket endpoints (`POST`/`GET`/`PUT`/`DELETE`) enforcing `quantity >= 0` and blocking out-of-stock additions — [#6](https://github.com/FaysalAhmed/freshloop/issues/6)
- [ ] Implement transactional checkout endpoint (`POST /api/checkout`) validating in-stock items, persisting order records, clearing active basket, and returning an order reference — [#7](https://github.com/FaysalAhmed/freshloop/issues/7)
- [ ] Add `/healthz`, explicit CORS/security middleware, and rootless `backend/Containerfile` — [#8](https://github.com/FaysalAhmed/freshloop/issues/8)
- [ ] Write Go unit and `httptest` integration tests covering catalog queries, basket invariants, and transactional order persistence — [#8](https://github.com/FaysalAhmed/freshloop/issues/8)

---

## Phase 4: Frontend-to-Backend Integration

- [ ] Add HTTP `StorefrontService` adapter in `frontend/src/services/` targeting the Go API (keeping a clean config toggle for static fallback) — [#9](https://github.com/FaysalAhmed/freshloop/issues/9)
- [ ] Persist anonymous basket/session ID in `localStorage` and recover safely from `404` / stale / corrupted session IDs — [#9](https://github.com/FaysalAhmed/freshloop/issues/9)
- [ ] Configure Vite dev proxy (`/api` -> Go backend) and `frontend/nginx.conf` upstream proxy for containerized runs — [#9](https://github.com/FaysalAhmed/freshloop/issues/9)
- [ ] Verify non-blocking loading, error, and retry flows against live Go API responses — [#9](https://github.com/FaysalAhmed/freshloop/issues/9)

---

## Phase 5: End-to-End QA, Documentation & Final Deliverables

- [ ] Add end-to-end smoke verification (e.g., Playwright across mobile `320px` and desktop `1280px` viewports) — [#10](https://github.com/FaysalAhmed/freshloop/issues/10)
- [ ] Update [`README.md`](../../README.md) with full-stack Go + DB setup, architecture overview, and documented test results — [#10](https://github.com/FaysalAhmed/freshloop/issues/10)
- [ ] Update [`prd.md`](./prd.md) status and [`AGENTS.md`](../../AGENTS.md) with Go backend build/lint/test commands — [#10](https://github.com/FaysalAhmed/freshloop/issues/10)
- [ ] Run final full verification pass (`frontend` typecheck/lint/test/build + `backend` `go test ./...` + Podman Compose smoke test) — [#10](https://github.com/FaysalAhmed/freshloop/issues/10)
