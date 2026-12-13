# 21.1 Watching the network: request and response events

- **Type:** demo
- **Code:** `network-events.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Reading traffic inside the test instead of guessing from the screen. The first test adds `page.on('request')` and
`page.on('response')` listeners before `page.goto`, sorts the Orderly customers table by Company, and finds the
answer to `GET /api/customers?...&sort=company&order=asc` with status 200 in its log. The second test opens the
broken page: the 404 image and the 500 API call show up as responses, not as failed requests; only the "Call a
closed port" button produces a `requestfailed` event (`net::ERR_CONNECTION_REFUSED`). The third test asks the page
afterwards with `page.requests()`.

## Commands on camera

```sh
npx playwright test network-events.spec.ts
npx playwright test network-events.spec.ts --trace on
npx playwright show-trace test-results/<test folder>/trace.zip
```

Real results on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium): `3 passed (1.6s)`, VERIFY PASS.
Logged by the run:

```text
  '>> GET http://localhost:4100/api/customers?page=1&pageSize=10&sort=company&order=asc',
  '<< 200 http://localhost:4100/api/customers?page=1&pageSize=10&sort=company&order=asc'
{
  bad: [
    '404 http://localhost:4100/api/missing-chart.png',
    '500 http://localhost:4100/api/health'
  ],
  failed: [
    'http://127.0.0.1:47/orderly-unreachable net::ERR_CONNECTION_REFUSED'
  ]
}
```

The trace was not opened here. TODO(recording): the trace's Network tab, and Chrome DevTools Network on
`/customers` and `/playground/broken`.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/network via research/01-playwright-docs.md (network events):
  `page.on('request')`, `page.on('response')`. `page.requests()` is in the 1.56 release notes and the Page method
  list in research/01-playwright-docs.md. `requestfailed` and `request.failure()` are on the Request/Page API
  pages (the 11.6 lesson quotes: HTTP error responses "are still successful responses from HTTP standpoint").
- Resolved: from the running app: the column header button "Company" requests
  `/api/customers?page=1&pageSize=10&sort=company&order=asc`; the broken page's 404 is `/api/missing-chart.png`, the
  500 is `/api/health` (fault switch); "Call a closed port" fetches `http://127.0.0.1:47/orderly-unreachable` and the
  page shows "Network request: Failed: no answer from the server".
- Open: `page.requests()` returns a limited number of recent requests; the exact limit was not checked. Do not
  state a number on camera.
- Resolved (2026-12-13): the Customers table shows before its rows are fetched, so the third test waits for
  "Showing 1 to 10 of ... customers" before it calls `page.requests()` (15 runs passed).
