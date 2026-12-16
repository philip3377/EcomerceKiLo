# ShopEase project flow

ShopEase is a demo storefront built with React, TypeScript, and Vite. Shoppers can browse products, manage a cart, place a mock order, and check its status. During development, Vite serves both the React app and the mock API.

## Run the project

From the project root, install dependencies and start the Vite development server.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The built-in mock API runs as development middleware. A production build or Vite preview needs a separate API to load products and create orders.

## Shopping flow

```mermaid
flowchart TD
    Browse["Browse, search, and filter products"] --> Cart["Add items and review the cart"]
    Cart --> Checkout["Enter shipping and card details"]
    Checkout --> Valid{"Form valid?"}
    Valid -->|No| Checkout
    Valid -->|Yes| Submit["Send POST /api/orders"]
    Submit --> Accepted{"Order created?"}
    Accepted -->|No, show error and keep cart| Checkout
    Accepted -->|Yes| Confirm["Clear cart and show order confirmation"]
    Confirm --> History["Open Orders from the navigation"]
    History --> Track["Select Track Order to see current status"]
```

1. **Browse products (`/`).** The home page fetches the catalog from `GET /api/products`. Search matches product names and descriptions, and the category dropdown filters the loaded catalog. Adding an in-stock product puts it in the shared cart and updates the navigation badge.
2. **Review the cart (`/cart`).** Shoppers can change quantities, remove products, or clear the cart. The cart shows the sum of each item's price times its quantity. Quantity changes stay within the stock shown for that item.
3. **Check out (`/cart`).** Proceed to Checkout opens the form on the same page. The form validates the shopper's name, email, shipping address, and card number, then passes customer details and the last four card digits to the cart page. The cart page sends those details and the cart items to `POST /api/orders`. Checkout simulates order creation without charging the card.
4. **Create the order.** The mock API checks that the cart contains items, required customer fields are present, and each product exists and has enough stock. It calculates the total, creates a `pending` order, reduces available stock, and returns the order. If the request fails, the app displays the error and keeps the cart available for retry.
5. **Show confirmation (`/order-confirmation`).** After a successful response, the app stores the returned order in React context, clears the cart, and opens the confirmation page. The page shows the order ID, purchased items, total, shipping information, and masked card digits.
6. **View and track orders (`/orders`).** The Orders link is always visible in the navigation. The page fetches its list from `GET /api/orders`; a failed fetch shows a retry panel that is distinct from the empty state. Track Order fetches `GET /api/orders/:id` and displays the current status in a notification, which renders 2xx responses as status information. The mock API creates orders as `pending` and has no status update route.

Unknown URLs render a "Page not found" fallback panel with a link back to the storefront.

## How the code connects

| File | Role |
| --- | --- |
| [`src/main.tsx`](../../../../src/main.tsx) | Starts React and wraps the app in the router and shared state provider. |
| [`src/App.tsx`](../../../../src/App.tsx) | Defines the four pages and renders the shared navigation and notifications. |
| [`src/context/AppContext.tsx`](../../../../src/context/AppContext.tsx) | Uses a reducer to manage cart, recently placed orders, theme, and notification state. |
| [`src/utils/api.ts`](../../../../src/utils/api.ts) | Sends HTTP requests, uses `/api` by default or `VITE_API_BASE_URL` when configured, and translates failures into structured responses. |
| [`vite.config.ts`](../../../../vite.config.ts) | Registers the mock API middleware with the Vite development server. |
| [`server/mockApi.ts`](../../../../server/mockApi.ts) | Serves the sample catalog and handles order creation, listing, and lookup. |

The cart and latest confirmation live in React memory, and the theme preference lives in browser local storage. See [backend-behavior.md](../project-backend/backend-behavior.md) for what survives a browser refresh or server restart and [api.md](api.md) for the HTTP contract.
