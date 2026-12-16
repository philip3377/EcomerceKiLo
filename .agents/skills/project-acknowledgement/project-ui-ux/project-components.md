# ShopEase project components

## Storefront and checkout pages

| Component | Route | Features |
| --- | --- | --- |
| [HomePage](../../../../src/pages/HomePage.tsx) | `/` | Loads the product catalog from `GET /api/products`. Renders labeled search and category filters plus an optional display-only price sort, shows the filtered product count and a clear-search control, and renders a `ProductCard` for each match. Adding available products updates the shared cart. Shows skeleton loading, a no-results state panel, and a fetch-error panel whose Retry reloads the page. |
| [CartPage](../../../../src/pages/CartPage.tsx) | `/cart` | Displays items through `CartItemRow`, calculates the cart total, and lets shoppers update quantities, remove items, or clear the cart. The empty cart uses the shared empty state panel. Opens `CheckoutForm` on the same route and passes the cart items for an in-form order review. On success, it saves the returned order, clears the cart, and opens the confirmation page. On failure, it displays the error and keeps the cart. |
| [OrderConfirmationPage](../../../../src/pages/OrderConfirmationPage.tsx) | `/order-confirmation` | Reads the latest order from shared state. Displays the order ID, item quantities and subtotals, total, shipping address, and masked card digits. Provides View Your Orders and Continue Shopping links. The missing-order branch uses the shared empty state panel. |
| [OrdersPage](../../../../src/pages/OrdersPage.tsx) | `/orders` | Always reachable from the navigation. Loads order history with `GET /api/orders` and shows each order's ID, date and time, status, items, and total. A failed fetch shows a retry state panel that is distinct from the empty list. Track Order fetches `GET /api/orders/:id`, disables the button while checking, and reports the result through the shared notification, which renders 2xx responses as status information. |

## Reusable UI components

| Component | Used by | Features |
| --- | --- | --- |
| [ProductCard](../../../../src/components/ProductCard.tsx) | `HomePage` | Shows a lazy-loaded product image, name, category, description, formatted price, star glyphs with the exact rating value and an "out of 5" label, and stock count (low stock in the warning color). The card is a flex column so metadata and the action button align at the bottom. Disables Add to Cart when sold out or when the cart already holds the item's full stock, and shows a transient "Added" state driven by the observed cart quantity passed in via `cartQuantity`. |
| [CartItemRow](../../../../src/components/CartItemRow.tsx) | `CartPage` | Shows an item's image, name, unit price, quantity, and subtotal. Quantity buttons carry product-specific accessible labels and disable at the quantity bounds; Remove carries an item-specific accessible label and uses a bordered destructive style. Calls the page's callbacks with the product ID so shared cart state can apply the update. |
| [CheckoutForm](../../../../src/components/CheckoutForm.tsx) | `CartPage` | Collects and validates the shopper's name, email, street address, city, ZIP code, and card number. Renders an in-form order summary from the `items` prop, a persistent in-form validation summary plus field-level errors associated through `aria-invalid`/`aria-describedby`, groups fields into Shipping and Payment sections, formats the total with `formatCurrency`, and disables Place Order while the request is in progress. Sanitizes text input and keeps only digits in the card field. |
| [Navbar](../../../../src/components/Navbar.tsx) | `App` | Links to Products, Cart, and Orders (all always visible). Uses `NavLink` active states, an inline cart badge, and a polite live region that announces the cart item count. Provides the light and dark theme toggle, which collapses to an icon-only control at `768px` and below. |
| [ErrorNotification](../../../../src/components/ErrorNotification.tsx) | `App` | Renders the shared message as an overlay with a status code badge, category label, message, and a collapsible Technical details disclosure containing the optional details, endpoint, and timestamp. 2xx responses render as status information (`role="status"`, "Order status"); errors render as alerts (`role="alert"`). Shoppers can dismiss it manually, and the provider clears it automatically after eight seconds. |

## App shell and shared state

| Component | Features |
| --- | --- |
| [App](../../../../src/App.tsx) | Defines the four page routes plus a wildcard "Page not found" fallback, renders a skip link to the main content, mounts the shared navigation, notifications, and footer, and applies the active theme to the document body. |
| [AppProvider](../../../../src/context/AppContext.tsx) | Shares cart items, recently placed orders, theme, notification data, and loading state through React context. The reducer merges repeated additions of the same product, caps quantities at the item's recorded stock, handles removal and clearing, and stores successful orders for the confirmation page. It restores the saved theme from local storage or uses the browser's color preference when no theme has been saved. |

The [React entry point](../../../../src/main.tsx) mounts `App` inside `BrowserRouter` and `AppProvider`. See [project-flow.md](../project-overview/project-flow.md) for the full shopping flow and [structure-map.md](../project-overview/structure-map.md) for the directory tree.
