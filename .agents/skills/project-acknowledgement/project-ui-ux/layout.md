# ShopEase UI layout

[App.tsx](../../../../src/App.tsx) defines the shared page structure. The pages and components provide the markup. [src/index.css](../../../../src/index.css) holds the reset, design tokens, theme overrides, focus rules, and shared primitives (`btn`, `field-control`, `state-panel`, `money`, `visually-hidden`, `skip-link`). [src/App.css](../../../../src/App.css) holds the application shell, navigation, page and component styles, and responsive rules.

## Shared page structure

```text
Skip link (visually hidden until focused; targets #main-content)
Sticky navigation (inner container up to 1200px)
Centered main content (up to 1200px wide)
Footer
Notification overlay (top right, when visible)
```

- The navigation bar sticks to the top. Its inner container matches the main content gutters (up to `1200px` wide, `2rem` side padding) and uses `min-height: 4rem`. The brand sits on the left; links and the theme toggle share the right side. At `480px` and below the bar wraps into two rows (brand and icon-only toggle on the first row, links on the second).
- `.app` is a flex column with `min-height: 100dvh` and `.main-content` uses `flex: 1`, so the footer stays pinned to the bottom on short pages.
- The main container fills the available width up to `1200px`, centers with auto side margins, and uses `2rem` padding. At `768px` and below, the main and navigation padding shrink to `1rem`.
- Notifications use fixed positioning at the top right, `width: min(30rem, calc(100% - 2rem))`, and scroll internally past `70dvh`.
- Every interactive element shares a `:focus-visible` outline, and non-essential animation is disabled under `prefers-reduced-motion: reduce`.

## Storefront grid

The [home page](../../../../src/pages/HomePage.tsx) stacks a compact hero band (`1.5rem` vertical padding desktop, `1rem` at `768px` and below, `clamp(1.75rem, 3vw, 2.5rem)` heading), a labeled filter bar (search, category, and an optional display-only price sort), a result-count row with a clear-search control, and the product grid. Filter controls stack full width at `768px` and below.

`.product-grid` uses CSS Grid with equal-width columns and a `clamp(1rem, 2vw, 1.5rem)` gap. Loading placeholders and the no-results state span the full grid; loading reserves the filter bar and renders four skeleton cards.

| Viewport width | Product columns |
| --- | --- |
| Over `768px` | Four equal columns |
| Over `480px` through `768px` | Two equal columns |
| `480px` and below | One column |

Each [product card](../../../../src/components/ProductCard.tsx) is a flex column with a `4/3` image area (`object-fit: cover`). Card content grows so the price/rating row, stock line, and action button align toward a common bottom edge across a row.

## Cart, checkout, and orders

| View | Layout |
| --- | --- |
| [Cart](../../../../src/pages/CartPage.tsx) | Cart rows use a CSS Grid with named areas — desktop `5rem minmax(0, 1fr) auto auto auto` (image, details, quantity, subtotal, remove). At `768px` and below rows switch to two-column areas with a full-width Remove. The order summary sits below the list; cart actions stack full width at `768px` and below. |
| [Checkout](../../../../src/components/CheckoutForm.tsx) | A centered form panel up to `500px` wide with an in-form order review block and grouped Shipping/Payment sections. Panel padding is `2rem` desktop, `1.5rem` at `768px` and below, and `1rem` at `480px` and below. City and ZIP share a row on wider screens and stack at `768px` and below. |
| [Order confirmation](../../../../src/pages/OrderConfirmationPage.tsx) | A centered card up to `550px` wide with the same padding steps as checkout. Summary and shipping sections are left-aligned, and the action row holds View Your Orders and Continue Shopping. |
| [Orders](../../../../src/pages/OrdersPage.tsx) | Order cards form a vertical list. Headers wrap at `768px` and below; footers stack full width at `480px` and below. |
