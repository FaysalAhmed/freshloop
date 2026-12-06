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

---

## 3. Manual Responsive & Keyboard Accessibility Checklist

Use this checklist when verifying UI changes in Chrome DevTools across `320px`, `768px`, and `1280px` viewports:

1. **Mobile (`320px × 800px`):**
   - `document.documentElement.scrollWidth <= window.innerWidth` on both `Home` and `Browse groceries` (`?view=catalog`).
   - Header (`FreshLoop`, `Home` / `Browse groceries`, basket button) wraps cleanly without clipping or overlap.
   - All interactive tap targets measure `>= 44×44px` (nav buttons, banner CTA, category pills, product Add/`QuantityStepper` buttons, catalog filters, `MobileBasketBar`, `BasketDrawer`, and `CheckoutModal`).
   - Basket starts hidden, `MobileBasketBar` is visible, adding items updates count/subtotal, and `BasketDrawer` opens/closes cleanly.
2. **Tablet (`768px × 1024px`):**
   - Zero horizontal overflow on both views; row banner, 2-column shelves, 4-column catalog filter bar, and 3-column catalog grid align cleanly without cramped controls.
3. **Desktop (`1280px × 900px`):**
   - Zero horizontal overflow; single-row header (`FreshLoop` | `Home`, `Browse groceries` | `Basket`), `MobileBasketBar` hidden, 4-column shelves & catalog grid, right-hand slide-over `BasketDrawer` sidebar, and complete checkout handoff (`Proceed to checkout` -> `Confirm order` -> `Order reference:` -> `Start new order`).
   - URL `?audience=frequent_shopper` and `?audience=student` update personalized sections while preserving `localStorage` basket state.
4. **Keyboard & Accessibility Semantics (`320px` and `1280px`):**
   - `Tab` from top reveals `Skip to storefront content` and focuses `<main id="main-content">`; `:focus-visible` outlines remain visible with zero keyboard traps.
   - Opening `BasketDrawer` or `CheckoutModal` moves focus inside the dialog, traps `Tab` / `Shift+Tab`, closes on `Escape`, and restores focus to the trigger.
   - Landmarks (`header`, `nav`, `main`, `footer`), single `<h1>` per active view, `aria-current="page"`, and `aria-live` updates work with zero console errors.
