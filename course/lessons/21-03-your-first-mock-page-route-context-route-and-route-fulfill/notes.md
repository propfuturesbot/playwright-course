# 21.3 Your first mock: `page.route`, `context.route` and `route.fulfill`

- **Type:** demo
- **Code:** `rates-mock.spec.ts`, `invoice-tab.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Answering a request from the test. In `rates-mock.spec.ts` a `page.route('**/api/widgets/rates', ...)` handler,
registered before `page.goto`, answers with `route.fulfill({ json })`, and the dashboard's Exchange rates widget
shows exactly our one rate. A second test answers with `status: 503` and a plain `body`, and the widget shows
"Rates are unavailable." In `invoice-tab.spec.ts` the "Open invoice" link opens a new tab: a `page.route` on the
first page does not reach that tab (the real invoice loads), while `context.route` covers every page of the
context, popups included, and the tab shows our HTML.

## Commands on camera

```sh
npx playwright test rates-mock.spec.ts invoice-tab.spec.ts
npx playwright test rates-mock.spec.ts --ui
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium): `4 passed (1.0s)`, VERIFY PASS.
UI mode was not opened here. TODO(recording): UI mode's Network tab with the fulfilled rates request, and Chrome
DevTools Network on `/dashboard` with the real `GET /api/widgets/rates`.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/mock via research/01-playwright-docs.md: `page.route(...)` with
  `route.fulfill({ json })`, set up before `page.goto()`. https://playwright.dev/docs/network: `context.route`
  covers the whole context "includes popups", `page.route` a single page; `route.fulfill({ status, body })`.
- Resolved: https://playwright.dev/docs/api/class-route read on 2026-12-12: `route.fulfill()` options `body`,
  `contentType`, `headers`, `json`, `path`, `response`, `status`.
- Resolved: from the running app: the dashboard region "Exchange rates" lists `USD to <currency>` and the rate with
  four decimals; on a failed call it shows "Rates are unavailable."; `/orders/ord_037` has the link
  "Open invoice" (`target="_blank"`) to `/api/orders/ord_037/invoice`, whose page heading is "Invoice ORD-1037".
- Open: Orderly's rates widget returns fixed sample data, not a changing rate. On camera, show the real fixed
  values first (EUR 0.92, GBP 0.79, INR 83.1, JPY 148.5), then the mocked one.
