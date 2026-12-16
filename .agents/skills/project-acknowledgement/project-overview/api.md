# ShopEase API

Use this reference for changes involving requests, response data, or the mock backend. The [frontend API client](../../../../src/utils/api.ts) uses `VITE_API_BASE_URL` when set and defaults to `/api`. The [Vite configuration](../../../../vite.config.ts) mounts the [mock API](../../../../server/mockApi.ts) in the development server. Products, orders, and stock changes live in memory and reset when that server restarts.

## API contract

| Method and path | Input | Successful response | Route-specific errors |
| --- | --- | --- | --- |
| `GET /api/products` | None | `200` with `Product[]` | — |
| `GET /api/products/:id` | Numeric product ID | `200` with `Product` | `404` for an unknown product |
| `POST /api/orders` | JSON body with `items: CartItem[]` and `customer: CustomerInfo` | `201` with the created `Order` | `400` for invalid JSON or a missing or empty item list, `422` for missing required customer fields, `404` for an unknown product, `409` for insufficient stock, and `500` for a processing failure |
| `GET /api/orders` | None | `200` with `Order[]`, which can be empty | — |
| `GET /api/orders/:id` | String order ID | `200` with `Order` | `404` for an unknown order |

The mock returns `404` for unrecognized API paths and `405` for unsupported methods on recognized paths. It ignores query strings when matching routes. The storefront performs product search and category filtering in the browser.

### Data shapes

| Type | Fields |
| --- | --- |
| `Product` | Numbers `id`, `price`, `rating`, and `stock`. Strings `name`, `description`, `image`, and `category`. `image` is a root-relative path under `/images/` — the files live in `public/images/` and are served at the site root, so `/public/...` paths would 404 in builds. |
| `CartItem` | `product` is a full `Product` object and `quantity` is a number. |
| `CustomerInfo` | String fields `name`, `email`, `address`, `city`, `zipCode`, and `cardLast4`. The checkout form sends only the last four card digits. |
| `Order` | String `id`, `items: CartItem[]`, numeric `total`, `customer: CustomerInfo`, `status`, and `createdAt`. The TypeScript model declares `createdAt` as `Date`, while the HTTP response carries an ISO timestamp string. |

The server sends raw JSON data on success. Its error body contains `statusCode`, `message`, `timestamp`, and optional `details` and `path`. The frontend wraps either result in `ApiResponse<T>` with `success`, `statusCode`, `data`, and `error`. It uses a 15-second fetch timeout and maps aborted requests to a client-side `504` and other fetch failures to a client-side `500`. See the [domain types](../../../../src/types/index.ts) and [response types](../../../../src/types/api.ts).

## Frontend usage

| Client helper | Current caller and behavior |
| --- | --- |
| `getProducts()` | [HomePage](../../../../src/pages/HomePage.tsx) loads the catalog before rendering product cards. |
| `getProduct(id)` | Available for product lookup. The current storefront renders product data from the catalog and has no detail page. |
| `createOrder(items, customer)` | [CartPage](../../../../src/pages/CartPage.tsx) submits the cart and validated customer details. On success it saves the returned order, clears the cart, and opens confirmation. |
| `getOrders()` | [OrdersPage](../../../../src/pages/OrdersPage.tsx) loads the order list. |
| `getOrder(id)` | [OrdersPage](../../../../src/pages/OrdersPage.tsx) calls it when the shopper selects **Track Order**. |
| `validateCoupon(code)` | Client-only helper that sends `POST /api/coupons/validate` with `{ code }` and expects `{ valid, discount }`. No page calls it, and the mock returns `404` for that path. |

The mock creates orders as `pending`. The shared model also defines `confirmed`, `shipped`, and `delivered`. The available routes above cover creation and lookup. See [backend-behavior.md](../project-backend/backend-behavior.md) for the server-side order sequence and stock updates.
