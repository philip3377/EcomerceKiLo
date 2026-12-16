# ShopEase UI/UX Improvement — Implementation Plan

**Date:** 2026-12-16 · **Status:** Planning complete — awaiting human approval before implementation
**Scope:** Presentation-layer and accessibility improvements only. No business-logic, API-contract, reducer, or dependency changes.
**Approval gate:** Do not implement until the user approves this plan.

> Note: the repository's configured `plan_directory` is `plan/` (`.agents/skills/Agent.md`), but session permission rules block writes outside permitted plan directories. This plan is therefore saved to the permitted repo-root `plans/` directory. Move it to `plan/ui-ux-improvement-plan.md` if that location is required.

---

## 0. Method and Multi-Agent Record

| Item | Detail |
|---|---|
| Agent A | Lead (this agent, StudioAMK `studioamk-plan`) — UX & Usability focus |
| Agent B | GPT subagent on the **OpenAI** provider, model **`openai/gpt-6.3-astra`** — Visual Design & Frontend Architecture focus |
| Phase 1 tooling | `agent_manager` / `agent_manager_models` tools were **not available** in this session, and the configured `gpt-plan` custom agent is a *primary-mode* agent that cannot be spawned as a subagent (error: "Agent 'gpt-plan' is a primary agent and cannot be used as a subagent"). Fallback: Agent B was launched as a read-only `explore` task child on the OpenAI GPT model (the same model configured for `gpt-plan` in `C:\Users\dalzo\.config\kilo\kilo.jsonc`), in the same local workspace `C:\EcomerceKiLo`, with the gpt-plan planner role embedded in its prompt. No additional worktrees were created. |
| Phase 2 | Both agents independently read `AGENTS.md`, `.agents/skills/Agent.md` (skill routing), the `project-acknowledgement` skill and its UI/UX task mapping, the Steps skill (understanding/planning steps), and the full source and styles. |
| Phase 4 | Direct agent-to-agent discussion on the shared Kilo board (`board_post` / `board_read`), 2 of 3 allowed rounds; full transcripts stored on the board. No communication was fabricated; the only deviation from the requested mechanism (`agent_manager`) is the tooling limitation recorded above. |
| Evidence basis | **All findings are source-based.** Live rendering could not be inspected: no dev server was running (ports 5173/5174/4173 refused connections) and bash permission rules prevented starting one (`npm`/`Start-Process` not allowed). Runtime/visual verification is therefore part of the implementation acceptance criteria, not this plan. |

---

## 1. Current UI/UX Assessment

React 19 + TypeScript + Vite storefront with four routes (`/`, `/cart`, `/order-confirmation`, `/orders`), React Context shared state (`src/context/AppContext.tsx`), a mock API mounted as dev middleware (`server/mockApi.ts`), and one 643-line plain-CSS stylesheet (`src/index.css`; `src/App.css` is an empty stub). Existing strengths both agents agreed to preserve: clean page/component/state/API separation, an existing CSS-variable foundation, reusable button classes, lazy-loaded local imagery, labeled checkout inputs with autocomplete attributes, an established 1/2/4-column product grid, persisted light/dark theme with system-preference fallback, and a shared notification lifecycle.

Assessment of gaps (merged, source-cited):

| # | Area | Finding | Evidence |
|---|---|---|---|
| 1 | Feedback semantics | Successful **Track Order** dispatches `statusCode: 200` through `SET_ERROR` and renders as a "Network Error" notification | `src/pages/OrdersPage.tsx:24-40`, `src/components/ErrorNotification.tsx:4-14` |
| 2 | Accessibility | Search input and category select have no accessible names; qty `+`/`-` buttons unlabeled; star rating is raw ★/☆ glyphs with no accessible name | `src/pages/HomePage.tsx:92-104`, `src/components/CartItemRow.tsx:19-21`, `src/components/ProductCard.tsx:21` |
| 3 | Accessibility | `.btn` family has no `:focus-visible` rule (only `.theme-toggle-btn` does) | `src/index.css:98-101,267-296` |
| 4 | Accessibility | Rating color `#f59e0b` on white ≈ 2.2:1 (fails 4.5:1); cart badge white on `#ef4444` at 0.7rem ≈ 3.9:1 (fails) | `src/index.css:151-165,262` |
| 5 | Assets | Product image paths are `/public/images/...` in **both** `server/mockApi.ts` (the runtime catalog source) and `src/data/products.ts`. Works in dev (Vite serves project root); **404s in any build/preview** because `dist/` holds `public/` contents at root (verified: `dist/images/` exists, no `dist/public/`) | `server/mockApi.ts:6-13`, `src/data/products.ts:9-79`, `dist/` |
| 6 | Feedback | No add-to-cart feedback: button state unchanged, no announcement; nav badge increments silently | `src/components/ProductCard.tsx:26-32`, `src/components/Navbar.tsx:17` |
| 7 | IA | Orders nav link appears only after a session order, but the page is server-backed and survives browser refresh — link vanishes while data remains | `src/components/Navbar.tsx:19`, `src/pages/OrdersPage.tsx:13-22`, backend-behavior.md data-lifetime table |
| 8 | Checkout | No order review (items not listed; only total); validation summary only in a top-right toast that auto-dismisses after 8s while the form is centered; card field is raw digits; total uses `toFixed(2)+" USD"` vs `formatCurrency` elsewhere | `src/components/CheckoutForm.tsx:118-123,60-71`, `src/context/AppContext.tsx:152-157` |
| 9 | Checkout | Checkout is a same-route toggle with local state; browser Back never returns to the cart view (it follows the previous history entry) | `src/pages/CartPage.tsx:13,82-89` |
| 10 | IA | No 404 catch-all — unknown URLs render navbar + blank main | `src/App.tsx:25-30` |
| 11 | Branding | Placeholder title "E-Commerce update Quick update testing"; no meta description | `index.html:9` |
| 12 | Loading states | Home loading = hero + text only (grid pops in with layout shift); Retry = full `window.location.reload()`; Orders loading = bare `h1` | `src/pages/HomePage.tsx:60-69,77`, `src/pages/OrdersPage.tsx:42-48` |
| 13 | Theming | Dark theme does not cover native controls: checkout inputs have no background/color; no `color-scheme`; notification severity surfaces are hardcoded light-only; status badges/icon/secondary-hover hardcoded | `src/index.css:404-411,524-527,555-571` |
| 14 | Layout shell | `#root` is a flex column but `.app` is not, so `.main-content`'s `flex: 1` is inert and the footer is not pinned on short pages | `src/index.css:103-107,167-173`, `src/App.tsx:21-35` |
| 15 | CSS coupling | `.order-id` defined twice (index.css:466 and :515) — confirmation margins leak into order-history rows; inline `marginLeft` in OrdersPage | `src/index.css:466,515`, `src/pages/OrdersPage.tsx:81-87` |
| 16 | Mobile | Notification `min-width: 320px` + `right: 1rem` overflows a 320px viewport; nav has no wrapping/compact strategy; cart/checkout/confirmation lack narrow-screen rules | `src/index.css:541-553,629-643` |
| 17 | Motion | `prefers-reduced-motion` covers only the theme icon (notification slide-in, card transforms, button scaling unaffected) | `src/index.css:74-92` |
| 18 | Misc UX | Clear Cart destructive without confirmation; confirmation lost on refresh (context-only, contains PII — do not persist); order dates lack time; qty minus at qty=1 is a silent no-op; notification copy exposes statusCode/endpoint/timestamp to shoppers | `src/pages/CartPage.tsx:81`, `src/pages/OrderConfirmationPage.tsx:9-16`, `src/context/AppContext.tsx:80`, `src/components/ErrorNotification.tsx:24-45` |

---

## 2. Identified Problems

Consolidated from both agents (A = UX/usability, B = visual/architecture):

| ID | Problem | Source |
|---|---|---|
| P-A1 | Success shown through the error channel ("Network Error" for 200) | A + B (B03) |
| P-A2 | Unlabeled controls and missing focus indicators (WCAG 1.3.1 / 2.4.7 / 4.1.2) | A + B (B09) |
| P-A3 | Contrast failures: rating stars, cart badge | A |
| P-A4 | Broken product image URLs in production builds | A (B flagged as risk) |
| P-A5 | No add-to-cart feedback | A |
| P-A6 | Orders link hidden although page is server-backed | A |
| P-A7 | Checkout: no order review; validation summary far from fields and auto-dismissed | A |
| P-A8 | No 404 route; placeholder title/meta | A + B (B10) |
| P-A9 | Loading states cause layout shift; no skeletons | A + B (B08/B16) |
| P-B1 | Incomplete dark-theme coverage (native controls, severity surfaces, `color-scheme`) | B (B01) |
| P-B2 | Narrow-screen overflow risk: notification width, nav, cart/checkout wrapping | B (B02/B06) |
| P-B3 | Inconsistent spacing, control sizes, currency formatting, selector coupling | B (B04/B07) |
| P-B4 | Product cards not aligned across rows | B (B05) |
| P-B5 | Footer not pinned on short pages (flex shell incomplete) | B |
| P-B6 | Reduced-motion not standardized | B (B09) |

---

## 3. Agent A Recommendations (independent, pre-discussion)

UX & Usability focus: P0 — tracking fix, accessible labels, focus-visible, image-path fix. P1 — add-to-cart feedback, always-visible Orders link, in-form order review, near-field persistent validation summary, title/meta, NotFound route, rating contrast. P2 — result count/clear-search/sort, "View your orders" link, confirmation persistence, skeletons, reduced-motion, shopper-friendly copy, Clear-Cart confirm, date+time, disabled contrast. P3 — product detail page, cart localStorage persistence, Luhn, pagination.

## 4. Agent B Recommendations (independent, pre-discussion)

Visual Design & Frontend Architecture focus (R01–R16): P0 — R01 tracking semantics, R02 notification overflow, R03 themed controls. P1 — R04 design-token completion, R05 responsive/route-aware navigation, R06 card alignment, R07 control dimensions (2.75rem), R08 cart/checkout presentation, R09 focus + reduced motion, R10 shared state panels. P2 — R11 hero replacement, R12 CSS maintainability, R13 shared order summaries, R14 shell/title. P3 — R15 hover refinement, R16 skeletons. Proposed a full semantic token palette, type/spacing scales, CSS file split, and a 7-phase rollout.

---

## 5. Discussion Summary

Two rounds on the shared board (limit three; round three unnecessary).

**Round 1 — plans exchanged.** Agent A reviewed B's plan (agreements: R01/R02/R03/R09/R10, flex-shell and `.order-id` coupling findings confirmed) and raised challenges C1–C6 plus questions Q1–Q8. Agent B replied source-based: accepted accessible-labels/focus promotion to P0, skeleton promotion to P2, always-visible Orders link (P1), in-form checkout review, persistent validation summary, add-to-cart feedback with accuracy conditions, NotFound wildcard as an explicit routing exception, image-path fix as P1 (verified `dist/images` contains all eight assets), compact hero instead of removal, dropping `--font-display`, and keeping all current light token values. Agent B corrected Agent A twice with evidence: (1) buttons use the UA `color: buttontext` default rather than inheritance, so explicit `.qty-btn` color is justified; (2) browser Back from checkout follows the previous history entry — it does not necessarily exit the app. Agent B also argued against persisting the last order because `Order` carries PII (name/address/cardLast4).

**Round 2 — closing.** Agent A conceded both corrections, reframed F7 ("Back never returns to the cart view"), withdrew order persistence on the PII rationale, confirmed B's conditional acceptances, and posted a consolidated P0–P3 decision list. Agent B replied: **CONFIRM all sections, no objections** (with source citations: remove the 320px `min-width` when fixing notification width; verify mobile nav with Orders visible as soon as P1 lands; retain the 1/2/4-column breakpoint contract). Consensus reached.

---

## 6. Agreements and Disagreements

**Agreements (final, both agents):** every item in Sections 7–12 below, the P0–P3 classification, the exclusion list, and the phased rollout with verification gates.

**Disagreements raised and how they were resolved (with project evidence):**

| Topic | A position | B position | Resolution |
|---|---|---|---|
| Hero | Keep (brand moment) | Replace with left-aligned intro (R11) | Compact gradient band retained at P2; no evidence the gradient harms use; error/Retry moved off the gradient (`src/index.css:184-194`) |
| `--font-display "Trebuchet MS"` | Drop (unpredictable fallback) | Proposed in token set | Dropped; single system stack per existing convention (`src/index.css:21`) |
| Light token value churn | Keep current values | Change bg/text/primary values | Keep all four current light values (computed compliant); dark-mode foreground override `#a5b4fc` for links/prices only |
| New routes | NotFound catch-all + optional `/checkout` route | "No additional routes" | NotFound wildcard accepted as the single explicit exception; checkout stays a same-route toggle with in-form review |
| Orders link visibility | Always visible | Preserve conditional | Always visible (P1) — page is server-backed (`Navbar.tsx:19` vs `OrdersPage.tsx:13-22`) |
| Validation toast timeout | Errors should persist | Preserve 8s timeout | Keep timeout; render the summary inside the form (presentation-only, single `alert` role) |
| Add-to-cart feedback | P1 include | Absent from B's plan | Included P1 with B's accuracy conditions (observed quantity increase, cap message, timer cleanup, never `SET_ERROR` for success) |
| Skeletons | P2 | P3 | P2 |
| Sort | P2 | "New interaction" concern | Optional P2, display-only copy, default order, price asc/desc only |
| Confirmation persistence | P2 persist last order | Defer (PII retention) | **Withdrawn** (PII rationale accepted); "No Order Found" fallback stays |
| Qty-button foreground color | "Inherits themed color" (weak) | Explicit color needed | B correct — UA `buttontext` default; explicit `color: var(--text)` |
| Browser Back from checkout | "Exits the app" (imprecise) | Follows previous history entry | B correct; reframed as "Back never returns to the cart view"; no history change in scope |

---

## 7. Proposed Design Direction

- **Identity:** retain ShopEase's indigo identity and the existing light palette values (`--primary #4f46e5`, `--bg #f8fafc`, `--text #1e293b`, `--text-secondary #64748b`, etc.). Complete — not replace — the token system with semantic additions (status, success/warning/info, rating, surfaces, focus) and full dark-mode overrides, including `--primary` foreground `#a5b4fc` for links/prices while `--primary-fill` keeps `#4f46e5` with white text.
- **Typography:** single system stack (`--font`); hierarchy via size/weight only. Type scale tokens `--text-xs` … `--text-display: clamp(1.75rem, 3vw, 2.5rem)`.
- **Spacing:** 0.25rem-based scale tokens; card padding 1rem; section separation 1.5rem; gutters 2rem desktop / 1rem mobile.
- **Elevation:** borders for everyday card separation; stronger shadows reserved for notifications and hover. Minimum control height 2.75rem.
- **CSS architecture:** `index.css` = reset, tokens, theme overrides, base typography, focus rules, shared primitives (`.panel`, `.state-panel`, `.field-control`, `.money`, `.visually-hidden`); `App.css` = shell, navigation, and component/route styles. Remove inline presentation styles and the duplicate `.order-id` declaration (scope confirmation vs history).
- **Feedback model:** 2xx dispatches render as status information (`role="status"`, "Order status"); errors remain `role="alert"`; actionable validation errors also render persistently inside the form; diagnostics (statusCode/endpoint/timestamp) collapse into a native `<details>`.
- **Motion:** transitions ≤200ms; all non-essential motion disabled under `prefers-reduced-motion: reduce`; hover lift only for `@media (hover: hover) and (pointer: fine)`.

## 8. Page-by-Page Improvements

**`/` — Catalog (HomePage.tsx)**
- Visible labels for search and category (keep existing controlled inputs and matching logic untouched); result count from the existing `filtered` memo; clear-search affordance (`setSearch('')`); optional display-only price sort (copy of `filtered`, default order).
- Compact hero band (1.5rem/1rem vertical padding, clamp heading); fetch error + Retry on a themed surface, not the gradient.
- Loading: reserve filter bar space + four `aria-hidden` skeleton placeholders using real grid rules + a loading status; keep the existing Retry behavior.
- "No products found" via shared `.state-panel`.
- Product cards: flex column with metadata/CTA pushed to the bottom (see Section 9).

**`/cart` — Cart + Checkout (CartPage.tsx, CartItemRow.tsx, CheckoutForm.tsx)**
- Cart rows via CSS grid — desktop `grid-template-columns: 5rem minmax(0,1fr) auto auto auto`; ≤768px two-column named areas (image/details; qty + subtotal; Remove full width); ≤480px stacked full-width actions. `font-variant-numeric: tabular-nums` on quantities/subtotals/total.
- Remove rendered as a bordered destructive action; Proceed to Checkout stays the dominant filled action; empty cart via `.state-panel` (existing CTA unchanged).
- Checkout: **in-form order review** — CartPage passes `items={state.cart}`; render "name × qty" rows with `formatCurrency` line totals before the total; total via `formatCurrency` (replacing `toFixed(2)+" USD"`); grouped Shipping/Payment sections with headings; responsive panel padding (2rem/1.5rem/1rem).
- Validation: persistent summary block inside the form (non-alert, derived from existing errors state), field-level inline errors with `aria-invalid` + `aria-describedby`; the toast remains the single `role="alert"`.
- Keep `noValidate`, sanitization, validation rules, card masking, submission handler, processing state, and "← Back to Cart".

**`/order-confirmation` (OrderConfirmationPage.tsx)**
- Padding 2rem desktop / 1rem mobile; "Order placed" heading; sections as `h2`; order ID with `overflow-wrap: anywhere`; long addresses wrap; masked card unchanged; "Continue Shopping" unchanged; **add "View your orders" Link to `/orders`**; "No Order Found" via `.state-panel` (no persistence — PII).

**`/orders` (OrdersPage.tsx)**
- Always reachable from the nav (Section 9, Navbar); local `useState` fetch-failure flag so a failed fetch is distinct from an empty list (presentation state only).
- Header wraps before stacking ≤768px; footer alignment via CSS (remove inline `marginLeft`); semantic status tokens (pending=warning, confirmed=info, shipped=primary-on-muted, delivered=success) with text labels retained; date + time; Track Order button gets a per-click pending state; successful tracking renders as status information (Section 9, ErrorNotification).

## 9. Component-Level Improvements

| Component | Change | Preserve |
|---|---|---|
| `App.tsx` | `.app` flex column + `min-height: 100dvh` (footer pinning); skip link to `<main>`; wildcard route `path="*"` rendering a `.state-panel` "Page not found" with a Link to `/` | Routes, theme effect, notification mount |
| `Navbar.tsx` | Orders link always visible; `NavLink` + `aria-current` active styling; `.navbar-inner` (1200px, gutters match main); `min-height: 4rem` instead of fixed 64px; ≤768px icon-only theme toggle (accessible label retained); ≤480px two-row layout (brand+toggle / links); flexible badge (`min-width: 1.25rem`, auto width); badge color white on `#4f46e5` | Count calculation, dispatches, aria-label/aria-pressed |
| `ProductCard.tsx` | Flex-column card, `min-width: 0` children, metadata/CTA bottom-aligned; rating rendered as aria-hidden glyphs + visible "4.5 out of 5" text (exact `product.rating`, no rounding); `--rating` token (`#a16207` light / `#fbbf24` dark); Add-to-Cart micro-state ("Added" 1.5s on observed quantity increase; "Maximum quantity in cart" at stock cap; timers cleared on unmount; never `SET_ERROR` for success feedback) | Data, lazy loading, stock threshold, disabled sold-out state, callback |
| `CartItemRow.tsx` | CSS grid rows; qty buttons ≥2.75rem with product-specific accessible names ("Increase quantity of Wireless Headphones"); explicit `color: var(--text)`; tabular numbers | ID callbacks, quantity math |
| `CheckoutForm.tsx` | Items review prop; `formatCurrency`; section grouping; `aria-invalid`/`aria-describedby`; in-form persistent summary | Validation rules, sanitization, payload, processing state |
| `ErrorNotification.tsx` | 2xx → status presentation (`role="status"`, "Order status", "Dismiss notification"); errors stay `role="alert"`; responsive width `min(30rem, calc(100% - 2rem))` (remove `min-width: 320px`), `overflow-wrap: anywhere`, `max-height: 70dvh` scrollable; themed severity surfaces via tokens; diagnostics behind native `<details>` | Dispatch data, manual dismissal, 8s timeout |
| `HomePage.tsx` / `OrdersPage.tsx` | Shared `.state-panel` branches; skeletons; labeled filters; count/clear/sort; fetch-failure flag | Fetch logic, matching, callbacks |

## 10. Responsive Design Strategy

Preserve the documented breakpoint contract: **1 column ≤480px, 2 columns 481–768px, 4 columns >768px** (`.agents/skills/project-ui-ux/layout.md`).

| Property | ≤480px | 481–768px | >768px |
|---|---|---|---|
| Product columns | 1 | 2 | 4 |
| Grid gap | `clamp(1rem, 2vw, 1.5rem)` | same | same |
| Nav | Two rows (brand+toggle / links) | Compact single row; icon-only toggle | Single row with label |
| Filters | Stacked | Stacked | Horizontal |
| Cart row | Stacked areas, full-width actions | Two-column areas | 5-column grid |
| Checkout/confirmation padding | 1rem | 1.5rem | 2rem |
| City + ZIP | Stacked | Stacked | Horizontal |
| Order header/footer | Stacked | Wrapping | Row |

- Product-card internals: `min-width: 0`, `padding: clamp(0.75rem, 1.5vw, 1rem)`, `.product-meta` wraps with 0.5rem gap, button text wraps (never overflows).
- Image frame `aspect-ratio: 4/3` replaces fixed 200px; `object-fit: cover` retained; verify cropping against all eight assets.
- `scroll-padding-top: 5rem` (8rem on mobile) for the sticky nav.
- Never fix overflow with global `overflow-x: hidden`; fix the responsible component.

## 11. Accessibility Improvements

1. **P0** — accessible names: visible labels (or `aria-label`) for search + category; product-specific qty button labels; rating as "X out of 5" text with `aria-hidden` glyphs.
2. **P0** — shared `:focus-visible` rule for all interactive elements: `:where(a, button, input, select):focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }`.
3. **P0** — contrast: badge white-on-`#4f46e5`; rating `#a16207`/`#fbbf24`; disabled controls styled via text/surface tokens (not whole-element opacity). Targets: 4.5:1 normal text, 3:1 large text and essential boundaries.
4. **P1** — skip link to `<main>`; `color-scheme: light/dark` on theme body classes; themed native controls.
5. **P1** — polite live region announcing cart changes; validation errors associated with fields (`aria-invalid`, `aria-describedby`); single `role="alert"` (toast) + non-alert in-form summary.
6. **P2** — full `prefers-reduced-motion` coverage; 200% zoom check; keyboard-only flow verification.

## 12. Affected Files and Dependencies

**Modify:**

| File | Scope |
|---|---|
| `src/index.css` | Tokens, typography, focus rules, shared primitives, theme overrides, reduced motion |
| `src/App.css` | Shell, nav, component/route styles, responsive rules (moves out of index.css) |
| `src/App.tsx` | Flex shell, skip link, wildcard route |
| `src/components/Navbar.tsx` | Always-visible Orders, NavLink/aria-current, responsive structure, badge |
| `src/components/ProductCard.tsx` | Card hierarchy, rating, add-to-cart feedback |
| `src/components/CartItemRow.tsx` | Grid row, labeled controls, explicit color |
| `src/components/CheckoutForm.tsx` | Items review, currency, grouping, aria associations, in-form summary |
| `src/components/ErrorNotification.tsx` | 2xx status semantics, responsive width, themed severities, `<details>` diagnostics |
| `src/pages/HomePage.tsx` | Labels, count/clear/sort, hero compaction, skeletons, state panels |
| `src/pages/CartPage.tsx` | Pass items to form, state panels, responsive actions |
| `src/pages/OrderConfirmationPage.tsx` | Layout cleanup, "View your orders", scoped selectors |
| `src/pages/OrdersPage.tsx` | Status tokens, footer alignment, date+time, fetch-failure flag, tracking presentation |
| `index.html` | Title "ShopEase — Online Store" + meta description |
| `server/mockApi.ts` | Image path literals only: `/public/images/<file>` → `/images/<file>` (asset URL fix, no logic) |
| `src/data/products.ts` | Same image path literals (kept in sync with mock) |

**Inspect, do not modify:** `src/main.tsx`, `src/context/AppContext.tsx`, `src/hooks/useApi.ts`, `src/utils/api.ts`, `src/utils/security.ts`, `src/types/*`, `vite.config.ts`, `package.json`.
**Documentation to update after verified implementation:** `project-ui-ux/layout.md`, `project-ui-ux/project-components.md`, `project-overview/project-flow.md` (Orders link visibility, wildcard route, asset path note). No structure-map change (no files added/removed).
**No new dependencies.** No lockfile changes.

## 13. Prioritized Implementation Phases

| Phase | Priority | Work | Gate |
|---|---|---|---|
| 1 | **P0** | Tracking 2xx→status semantics; accessible labels (search/select/qty/rating); `:focus-visible` everywhere; badge + rating contrast | Keyboard-only pass; tracking shows "Order status"; lint + build clean |
| 2 | **P1 correctness** | Image paths (both files, verify decode of all 8); title + meta; Orders link always visible; notification width fix; themed native controls + `color-scheme`; skip link; NotFound wildcard | All images decode in dev; no 404 blank pages; dark-mode controls readable; lint + build clean |
| 3 | **P1 interaction UX** | In-form order review; persistent validation summary + aria; add-to-cart feedback with stock-cap message | Full purchase flow at mobile + desktop; validation errors visible near fields |
| 4 | **P2 foundations** | Token completion (semantic + dark overrides); `.state-panel`; flex shell + footer pinning; CSS file split | Shared primitives render on all four routes without selector regressions |
| 5 | **P2 pages** | Responsive nav (two-row mobile, aria-current); compact hero; labeled filters + count/clear/optional sort; aligned product cards; cart grid; checkout grouping/currency; confirmation + orders cleanup | Grid stays 1/2/4 at breakpoints; nav fits with Orders visible and multi-digit badge |
| 6 | **P2 polish** | Skeletons; reduced-motion; date+time; disabled contrast; shopper-friendly copy with `<details>` diagnostics | Motion-free under reduced-motion; no layout shift on catalog load |
| 7 | Verification + docs | Lint, build, full manual matrix, documentation updates | Section 15 acceptance criteria met |

P3 items (fine-pointer hover refinement, product detail page, Luhn, pagination, cart persistence) are **deferred — not scheduled**; each requires separate approval.

## 14. Risks and Regression Considerations

| Risk | Mitigation |
|---|---|
| Shared-selector changes leak across pages | Inventory `.order-id` and other duplicates before moving rules; scope confirmation vs history selectors; test each migration step |
| 4-column grid cramped at 769–900px | Test 769/800/900px; `min-width: 0`, wrapping `.product-meta`, flexible padding |
| Nav wraps once Orders is always visible | Test with Orders visible + multi-digit cart badge at 320/375px |
| Dark-mode fill vs text contrast | Separate `--primary` (foreground) from `--primary-fill`/`--on-primary` |
| Aspect-ratio change crops images | Inspect all eight assets; adjust object-position only if needed |
| Image path fix | Verify all eight URLs **decode** (not just HTTP 200) in dev; remember the mock is dev-only middleware; mock serves the catalog — fix both files |
| Notification changes affect error handling | Presentation-only classification; keep `SET_ERROR`/`CLEAR_ERROR`, message data, timeout |
| Add-to-cart feedback races stock cap | Base feedback on observed cart quantity change; announce cap message; clear timers on unmount |
| CSS migration changes cascade order | Keep index.css before App.css semantics; move rules incrementally, one phase at a time |
| Styling accidentally changes behavior | Handlers, reducer actions, validation rules, and API calls must be byte-identical; diff review before each phase gate |
| Production preview lacks mock API | Run flow verification against `npm run dev` (middleware is dev-only per vite.config.ts) |

**Explicitly out of scope:** checkout validation redesign, cart/order persistence, order-status transitions, API hook replacement, product detail page, new named routes (wildcard excepted), UI frameworks/libraries, dependency changes.

## 15. Acceptance Criteria

1. All P0 and P1 items implemented and verified; P2 per phases 4–6.
2. The four existing routes and full shopping flow (browse → search/filter → add → cart ops → checkout → confirmation → orders → track) behave identically at the logic level.
3. Product grid remains exactly 1/2/4 columns at ≤480 / 481–768 / >768px.
4. Successful tracking renders as status information, never as "Network Error".
5. All interactive elements have accessible names and visible focus indicators; badge and rating pass 4.5:1.
6. Light and dark themes render consistently across all components, including native inputs and notifications.
7. All eight product images load and decode in the dev server; paths are build-correct (`/images/...`).
8. Unknown URLs show a "Page not found" panel with a link home.
9. No new dependencies, no lockfile changes, no reducer/API/validation-rule diffs.
10. `npm run lint` and `npm run build` pass with no new errors.
11. Affected project documentation (layout.md, project-components.md, project-flow.md) updated to match the verified result.

## 16. Testing and Verification Strategy

**Automated (from repo root):** `npm run lint`, `npm run build`. Record results; distinguish pre-existing failures from regressions.

**Manual (run `npm run dev`, then verify at 320, 375, 480, 481, 600, 768, 769, 900, 1024, 1280, 1440px):**
- No unintended horizontal scrolling; no clipped controls; footer pinned on short pages.
- Navigation usable with and without Orders visible; badge renders multi-digit counts.
- Full shopping-flow regression matrix: catalog load; search and category matching; empty results; catalog failure + Retry; repeated adds (stock cap); quantity bounds; remove and clear; empty-cart state; checkout open/return; invalid submit (field errors + in-form summary); valid submit (processing state, cart cleared, confirmation); order rejection (cart intact, readable error); confirmation fallback; orders list + track; notification dismiss (manual + 8s).
- Keyboard-only: Tab/Shift+Tab order, Enter/Space activation, visible focus, skip link.
- Themes: all four routes in light + dark; saved theme survives reload; system-preference fallback.
- Accessibility spot checks: 200% zoom, `prefers-reduced-motion`, screen-reader labels for rating/qty/search/notification.
- Contrast: measure the P0 pairs and themed controls against 4.5:1 / 3:1 targets.

---

**Restrictions honored:** planning only; no application source modified; no dependencies installed; no business logic changed; no Git write operations; only the Lead saved this plan. Implementation requires explicit human approval.
