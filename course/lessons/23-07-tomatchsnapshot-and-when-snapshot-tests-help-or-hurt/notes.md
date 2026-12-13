# 23.7 `toMatchSnapshot`, and when snapshot tests help or hurt

- **Type:** demo
- **Code:** `snapshots.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The customer CSV export (Customers, "Export CSV") is downloaded and stored with
`expect(csv).toMatchSnapshot('customers.txt')`: 61 lines, stable because the seed is pinned, committed in
`snapshots.spec.ts-snapshots/`. The dashboard gets two explicit assertions instead of a snapshot: 60 customers, and
the sales report total $13,234.19 once the slow report arrives. The deliberate failure is the "photocopy": a
text snapshot of the dashboard that recorded the loading screen and passes every time.

## Commands on camera

```sh
npx playwright test snapshots.spec.ts
```

Real results on 2026-12-12, chromium: first run wrote `customers-chromium-darwin.txt` ("A snapshot doesn't exist
at …, writing actual.", 1 failed, 1 passed); then verify-lesson `2 passed (4.9s)`, VERIFY PASS.

## Deliberate failure

Add a photocopy test (do not commit):

```ts
test('the dashboard photocopy', async ({ page }) => {
  await page.goto('/dashboard');
  const text = await page.getByRole('main').innerText();
  expect(text).toMatchSnapshot('dashboard.txt');
});
```

Real runs on 2026-12-12: the first wrote `dashboard-chromium-darwin.txt`; three more runs all passed. The stored
file is the loading state ("Customers / Loading", "Report status: / Running", "Loading sales report...",
"Loading rates..."). It is not flaky here: it is green and proves nothing, which is the point of the photocopy
analogy. The file was deleted after the run.

## VERIFY

- Resolved: `expect(value).toMatchSnapshot(name)` for text or binary data, commit the `-snapshots` folder
  (research, Visual comparisons). Text snapshots also get `-chromium-darwin` in the name (real run).
- Resolved: the export endpoint `GET /api/customers/export.csv` and the "Export CSV" button (`app/SPEC.md`, real
  page); the first CSV line is `id,name,email,phone,company,country,status,tier,createdAt`.
- Open: the outline's "flaky dashboard snapshot that fails daily" was not reproduced. "Revenue this month" and
  "Tasks due" depend on the real date, so a snapshot taken after the stats load would change with the date; not run.

## Linux baselines

The `-linux` files were written on 2026-12-13 in `mcr.microsoft.com/playwright:v1.66.0-noble` (the repo's own
`node_modules`, one `chromium` project with Desktop Chrome) against a fresh Orderly (in-memory database, seed date
2026-01-15) with `--update-snapshots=missing`; a second run in the same image passed against them. They are for
the recorded run on the Linux video worker.
