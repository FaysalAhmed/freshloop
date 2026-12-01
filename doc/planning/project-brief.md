# Project Brief: FreshLoop — Personalized Grocery Storefront

| Field | Value |
| :--- | :--- |
| **Project** | FreshLoop — Personalized Grocery Storefront |
| **Status** | Approved |
| **Source Brief** | [`take-home-project.md`](../../take-home-project.md) |

---

## 1. Background & Problem Statement

Customers need a fast, convenient way to browse groceries and place repeat orders. At the same time, business teams need to update promotions, campaigns, and homepage sections dynamically without waiting for frontend releases—while keeping core navigation, shared UI components, and the checkout experience consistent.

This project focuses on turning an ambiguous product problem into a practical, maintainable **React + TypeScript** frontend implementation powered by server-driven configuration, and clearly communicating the trade-offs behind architectural and product decisions.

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

A simple selector or route will allow switching between contexts, updating at least one storefront section or product collection. The implementation should also document how this client-selectable context could be replaced by a real server-driven audience or personalization system.

---

## 4. In-Scope Capabilities

### Personalized Storefront
- Responsive homepage driven by local JSON or a mock API configuration (including metadata for section `type`, `title`, `subtitle`, and data source or `productIds`).
- Supports at least these server-configured sections:
  - Promotional banner
  - Recently ordered or recommended products section
  - Category navigation section
  - One or more product collections
- Graceful handling of unknown section types without failing or breaking the page.

### Product Discovery
- Catalog of **at least 12 products** with: name, image or placeholder, category, price, unit or pack size, stock status, and optional offer or discount.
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
- Prevent quantities below zero and block adding out-of-stock products.
- Calculate and display the basket subtotal.
- Persist basket state across page refreshes (e.g., via `localStorage`).

### Checkout Handoff
- Provide a clearly marked checkout action leading to a summary or confirmation screen.
- Validate that the basket contains at least one item and display the basket total before final confirmation (no real payment processing).

### Engineering & UX Baseline
- Built with **React** and **TypeScript** using reusable, typed components.
- Strict separation between server response/configuration types and UI component types.
- Separation of data fetching / mock-data access from presentation components.
- Predictable, testable basket state and derived calculations.
- Responsive layout across mobile and desktop viewports.
- Accessible UI: semantic HTML, accessible labels, keyboard navigation, and visible focus states.
- Non-blocking loading and error states for mock API or local configuration fetching.
- Focused unit/component tests covering:
  - Product filtering and sorting
  - Basket quantity updates and totals
  - Local-storage basket restoration
  - Rendering a server-driven section
  - Empty-state or unknown-section handling

---

## 5. Out of Scope & Constraints

- **No custom backend** unless it meaningfully improves the solution.
- **No real payment processing** or account authentication.
- **No copyrighted brand assets**.
- **No production-ready infrastructure** setup.
- **No secrets, credentials, or private endpoints**.
- **Minimal third-party dependencies** and adherence to an appropriate Content Security Policy (CSP).

---

## 6. Deliverables

1. **Source repository** link.
2. **Working application**.
3. **Test instructions and test results** (with documented command and meaningful unit tests).
4. **Concise `README.md`** covering:
   - Setup and run instructions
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
- Server-driven UI and configuration design
- Component reuse and separation of concerns
- State management and derived values
- Testing and error handling
- Performance awareness
- Responsive design and accessibility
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
- **Mock Catalog & Audience Definitions:** Exact schema for the 12+ grocery products, promotional banners, and audience-specific JSON configurations (e.g., `student`, `frequent_shopper`, `new_customer`).
