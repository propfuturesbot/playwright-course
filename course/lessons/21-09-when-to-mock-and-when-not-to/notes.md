# 21.9 When to mock and when not to

- **Type:** concept
- **Code:** `mock-the-vendors.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The line from the outline, in one real run: fake the vendors, never Orderly itself. The first test fully mocks the
exchange-rate widget (`route.fulfill` with a fixed rate) and makes the weather vendor "down" (503), while every
other `/api/` call goes to the real Orderly server; a `response` listener prints those real calls, and the
Customers number (60, from the real API of a fresh workspace) is checked next to the mocked widgets. The second
test is the smaller intervention: it patches the real weather response with `route.fetch()` and changes one field,
so the rest of the real shape ("Cloudy in Northbridge") stays.

## Commands on camera

```sh
npx playwright test course/lessons/21-09-when-to-mock-and-when-not-to --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, the shared Orderly on port 4100):

```text
Running 2 tests using 1 worker

real Orderly calls: [
  '200 /api/me',
  '200 /api/reports/status',
  '200 /api/customers',
  '200 /api/orders',
  '200 /api/tasks'
]
  ✓  1 [chromium] › …/mock-the-vendors.spec.ts:10:1 › fake the vendors, keep Orderly real (182ms)
  ✓  2 [chromium] › …/mock-the-vendors.spec.ts:50:1 › patch: keep the real shape, change one field (160ms)

  2 passed (1.1s)
```

## Deliberate failure

None.

## VERIFY

- Resolved: best practices say to avoid testing third-party dependencies and to mock them with the network API
  (playwright.dev/docs/best-practices); `route.fulfill`, `route.fetch` and fulfilling with `response` plus `json`
  are on playwright.dev/docs/mock and were used in 21.3 and 21.5. The widget endpoints `/api/widgets/rates` and
  `/api/widgets/weather`, the texts "Weather is unavailable." and "Cloudy in Northbridge", and the fresh
  workspace's 60 customers come from the running app.
- Open: Orderly has no analytics beacon (the outline names one); the demo mocks the two widgets only. The list
  of real calls can grow with slowMo (the report status is polled once a second).
