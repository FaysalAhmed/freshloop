# Picnic Frontend Take-Home Project

## Project Brief

Build a **responsive, personalized grocery storefront** for **FreshLoop**. The experience should demonstrate how frontend teams use React, shared UI components, and server-driven configuration to create a flexible shopping experience for millions of customers.

This project is not about recreating an existing website. It is about turning an ambiguous product problem into a practical, maintainable frontend implementation and explaining the trade-offs behind your decisions.

## Timebox

Spend no more than **4-6 hours** on implementation.

If time is limited, document the omitted features and describe how you would complete them. Quality, maintainability, and product thinking matter more than adding every possible feature.

## Background

Customers need a fast and convenient way to browse groceries and place repeat orders. The storefront should adapt to customer preferences while allowing business teams to update campaigns and page content without waiting for a frontend release.

Build the first version of the storefront using a small server-driven page configuration. The configuration should control page sections and content while keeping navigation, checkout, and shared components consistent.

## Product Goal

Create a customer-facing experience that helps a shopper quickly:

1. Understand current promotions and shopping suggestions.
2. Discover relevant products.
3. Add products to a basket.
4. Adjust quantities in the basket.
5. Complete the checkout handoff.

## Functional Requirements

### 1. Personalized Storefront

Create a responsive homepage that supports at least these server-configured sections:

- A promotional banner
- A recently ordered or recommended products section
- A category navigation section
- One or more product collections

The page configuration must be provided as local JSON or by a mock API. It should include enough metadata to determine the section type, title, subtitle, and data source or product IDs.

Example configuration shape:

```json
{
  "page": "home",
  "audience": "student",
  "sections": [
    {
      "type": "banner",
      "title": "Fresh groceries this week",
      "subtitle": "Save on seasonal favorites"
    },
    {
      "type": "product_collection",
      "title": "Recommended for you",
      "productIds": ["milk-01", "bread-01", "apple-01"]
    }
  ]
}
```

The application should render unknown section types gracefully rather than failing.

### 2. Product Discovery

Provide at least 12 products with meaningful attributes:

- Name
- Product image or placeholder
- Category
- Price
- Unit or pack size
- Stock status
- Optional offer or discount

Users must be able to:

- Browse products by category.
- Search products by name.
- Sort products by name or price.
- Filter products by availability or category.

Search and filter state should work together and provide an empty-state message when no products match.

### 3. Basket

Allow users to add products to a basket and update quantities.

The basket should:

- Display product name, image or placeholder, price, quantity, and line total.
- Increase or decrease quantities.
- Remove products.
- Prevent quantities below zero.
- Calculate and display subtotal.
- Preserve basket state on refresh using local storage or a similar mechanism.
- Prevent adding out-of-stock products.

### 4. Checkout Handoff

Provide a clearly marked checkout action that shows a confirmation or summary screen.

The checkout handoff does not need real payment processing. It must validate that the basket contains at least one item and display the basket total before final confirmation.

### 5. Personalization

Provide at least two different storefront configurations for different customer contexts, for example:

- New customer
- Frequent shopper
- Student

Include a simple selector or route for switching contexts. Changing context should update at least one section or collection. Explain how this could be replaced by a real audience or server-driven personalization system.

## Technical Requirements

- Use React and TypeScript.
- Use reusable, typed components.
- Keep server response/configuration types separate from UI component types.
- Separate data fetching or mock-data access from presentation components.
- Keep basket state predictable and testable.
- Make the interface responsive across mobile and desktop.
- Use semantic HTML and accessible labels.
- Support keyboard navigation.
- Ensure controls have visible focus states.
- Avoid blocking UI interactions while unrelated data is loading.
- Handle loading and error states for the mock API or local configuration.
- Do not expose secrets or credentials.

## Testing

Include focused tests for the behavior that matters most:

- Product filtering and sorting.
- Basket quantity updates and totals.
- Local-storage basket restoration.
- Rendering a server-driven section.
- Empty-state or unknown-section handling.

Use the test framework available in the chosen project setup. If no tests are required by the starter repository, document the command needed to run a test suite and include at least meaningful unit tests.

## Deliverables

Submit:

1. A link to the source repository.
2. A short README that includes:
   - Setup and run instructions.
   - Architecture overview.
   - Server-driven configuration approach.
   - Personalization approach.
   - Trade-offs and assumptions.
   - Features deliberately left out because of the timebox.
   - What you would improve next.
3. The working application.
4. Test instructions and test results.

## Evaluation Criteria

The submission will be assessed on:

- Product understanding and prioritization.
- React and TypeScript fundamentals.
- Server-driven UI and configuration design.
- Component reuse and separation of concerns.
- State management and derived values.
- Testing and error handling.
- Performance awareness.
- Responsive design and accessibility.
- Code quality and maintainability.
- Clear communication of trade-offs.

## Constraints

- Do not build a backend unless it meaningfully improves the solution.
- Do not implement real payments or account authentication.
- Do not use copyrighted brand assets.
- Do not spend time creating production-ready infrastructure.
- Do not include any credential, secret, or private endpoint.

## Suggested Starter

A current React/TypeScript setup may be used. Vite, Next.js, or an equivalent React setup is acceptable.

You may use any styling approach, component library, or icon library. Use an appropriate content security policy and avoid unnecessary third-party dependencies.