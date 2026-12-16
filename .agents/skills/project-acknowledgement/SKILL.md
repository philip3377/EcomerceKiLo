---
name: project-acknowledgment
description: Guide ShopEase work on frontend components, responsive layouts, shared state, API contracts, and mock backend behavior.
---

# Project Acknowledgment

## Task mapping

ShopEase pages use React context for shared state and an API client for server requests. During development, Vite routes those requests to the mock backend. Start with the row that matches the task and open only the references needed.

| Task | Where to start |
| --- | --- |
| Locate a file, asset, or configuration entry | Use the [structure map](project-overview/structure-map.md). |
| Trace a shopper action, route, or shared state change | Follow the [project flow](project-overview/project-flow.md) and the [Project overview](#project-overview) checks. |
| Change a page, component, or layout using existing data and behavior | Use [UI/UX](#uiux) for component ownership and layout rules. |
| Change a frontend API call while preserving the server contract | Find the caller in [UI/UX](#uiux) and compare it with the [API reference](project-overview/api.md). |
| Change server behavior without changing the UI | Check the contract in [Project overview](#project-overview) and follow [Backend](#backend) for server logic and verification. |
| Change both frontend and backend behavior | Trace the contract and data flow in [Project overview](#project-overview), check [Backend](#backend), then follow [UI/UX](#uiux) for the affected interface. |

## Project overview

- Use the [structure map](project-overview/structure-map.md) to locate source files, assets, and project configuration.
- Follow the [project flow](project-overview/project-flow.md) from a shopper action through shared state and the API. For state changes, check who owns the value, when it resets, and whether the UI refetches it or reads it from React context.
- Check the [API reference](project-overview/api.md) for endpoints, request and response shapes, error codes, and frontend callers. Trace the caller into [src/utils/api.ts](../../../src/utils/api.ts) and check the route and method in [server/mockApi.ts](../../../server/mockApi.ts). Identify client-only helpers and proposed endpoints explicitly.

## Backend

Use [backend behavior](project-backend/backend-behavior.md) to trace order processing, stock updates, data lifetime, and local verification. Check [vite.config.ts](../../../vite.config.ts) to confirm where the middleware runs. Verify any shared contract affected by the change.

## UI/UX

- Use [project components](project-ui-ux/project-components.md) to find the React page, reusable component, or provider responsible for a feature across the storefront, cart, checkout, and orders pages.
- Check [layout](project-ui-ux/layout.md) for container widths, spacing, grid rules, and responsive behavior. Compare the affected JSX with [src/index.css](../../../src/index.css) and check every component that uses a shared selector before changing it.
- For product grid changes, verify the layout at widths up to `480px`, over `480px` through `768px`, and above `768px`.
- If a UI change reaches the API, use the [task mapping](#task-mapping) to select the additional checks.

## Update Documentation

After the Testing Step verifies a code or structure change, update the affected references before handoff. Choose references based on what the final diff actually changed.

| Verified change | Update |
| --- | --- |
| Project files or directories added, moved, renamed, or removed | [Structure map](project-overview/structure-map.md) and any links to changed paths. |
| Shopper flow, page routes, or shared state behavior | [Project flow](project-overview/project-flow.md). |
| API endpoints, request or response shapes, error codes, or frontend callers | [API reference](project-overview/api.md). |
| Mock server setup, order handling, stock updates, or data lifetime | [Backend behavior](project-backend/backend-behavior.md). |
| Frontend component responsibilities or page ownership | [Project components](project-ui-ux/project-components.md). |
| Grid, spacing, containers, or responsive layout | [Layout](project-ui-ux/layout.md). |

Check each updated reference against the final source and relevant test results. If a change affects multiple references, update each affected one.
