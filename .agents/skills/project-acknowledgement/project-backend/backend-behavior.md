# ShopEase mock backend

Read this guide when changing server-side order handling, stock, or the lifetime of mock data. Use the [API reference](../project-overview/api.md) for endpoint signatures, response shapes, and status codes.

## Server setup

[vite.config.ts](../../../../vite.config.ts) registers `mockApiPlugin()` through Vite's `configureServer` hook. Run `npm run dev` from the project root to start the middleware and use the local URL printed by Vite. The middleware in [server/mockApi.ts](../../../../server/mockApi.ts) handles paths under `/api/` and passes other requests to Vite.

## Order creation

1. `POST /api/orders` reads and parses the JSON body.
2. The handler checks for a nonempty item list and the required customer name, email, street address, city, and ZIP code.
3. It looks up each requested product by ID and compares the requested quantity with the current catalog stock. These checks run before the order is stored or stock is changed.
4. It calculates the total using the submitted item prices and quantities, then creates a timestamped order with status `pending`.
5. It stores the order, deducts purchased quantities from the catalog, and responds with `201` and the new order. Order lookup reads the stored order, and product lookup returns the updated catalog stock.

## Data lifecycle

| State | Where it lives | Browser refresh | Dev server restart |
| --- | --- | --- | --- |
| Catalog stock, mock order history, and order counter | The running mock server process | Retained while the same server process is running | Stock resets to catalog defaults, order history clears, and the counter starts over. |
| Cart and latest order used by the confirmation page | [React app context](../../../../src/context/AppContext.tsx) | Reset with the app | Reset the next time the app mounts. |

The Orders page fetches its list from the server, so it can still show previously placed orders after a browser refresh while the same server is running.

## Local verification

Use a separate local development server instance so the checks start with fresh mock data.

1. Read a product with `GET /api/products/:id` and record its current stock.
2. Use that product in a one-item `POST /api/orders` request with quantity `1` and dummy customer details. Confirm the response is `201`, the status is `pending`, and the returned total matches the unit price.
3. Use the returned ID with `GET /api/orders/:id` and confirm the order can be retrieved. Fetch the product again and confirm its stock dropped by one.
4. Submit another order requesting one more unit than the remaining stock. Confirm the response is `409`, the product stock is unchanged, and the order list has no new entry.
