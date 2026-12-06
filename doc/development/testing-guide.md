# Testing & Verification Guide

All tasks must run the relevant checks and verify every suite passes before finishing (see root [`AGENTS.md`](../../AGENTS.md)).

---

## 1. High-Value Behavioral Coverage

Automated tests across frontend and planned Go backend must cover:

1. **Product Discovery:** Combined name search, category filter, availability filter (`In stock only`), name/price sorting, and empty-state reset behavior.
2. **Basket State & Backend Validation:** Adding items, incrementing/decrementing, removing items, preventing negative quantities, blocking out-of-stock additions, accurate integer-cents line/subtotal/savings math, and backend persistence.
3. **Persistence & Recovery:** Basket restoration across page refreshes and graceful recovery from corrupted, stale, or invalid `localStorage` / session data.
4. **Server-Driven UI & Personalization:** Ordered section rendering, URL `?audience=` context switching, separate `Home` / `Browse groceries` navigation preserving basket state, and graceful handling of unknown section types or missing product IDs.
5. **Checkout Handoff:** Empty-basket / out-of-stock validation rejection and persisted order confirmation reference.
6. **Keyboard & Responsive Accessibility:** Skip-link target focusability, modal focus trapping and trigger focus restoration (`BasketDrawer`, `CheckoutModal`), `Escape` dismissal, and `320px` / `768px` / `1280px` viewport verification.

---

## 2. Verification Commands

### Frontend (run inside `frontend/`)

```powershell
npm run typecheck   # tsc -b --noEmit
npm run lint        # eslint .
npm test            # vitest run
npm run build       # tsc -b && vite build (injects production CSP)
```

### Container Stack (run at repo root)

```powershell
docker compose -f compose.yaml config
docker compose -f compose.yaml --profile dev config
# Once Podman machine is running:
podman compose up --build
```

### Planned Go Backend (once `backend/` is initialized)

```powershell
go vet ./...
go test ./...
```
