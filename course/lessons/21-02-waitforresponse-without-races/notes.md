# 21.2 `waitForResponse` without races

- **Type:** demo
- **Code:** `slow-dashboard.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Waiting for one real response instead of sleeping. Orderly's dashboard asks for a slow sales report
(`GET /api/reports/sales`, about 3 seconds) and polls `GET /api/reports/status` once a second until it says
`ready`. Each test starts `page.waitForResponse` first, then clicks the "Dashboard" link, then awaits the promise:
with a glob string (then the status and the JSON body are checked), with a regular expression, and with an async
predicate that waits for the first status response whose body says `ready`.

## Commands on camera

```sh
npx playwright test slow-dashboard.spec.ts
npx playwright test slow-dashboard.spec.ts --ui
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium): `3 passed (5.7s)`; the two report
tests took 3.2 s each and the status test 4.3 s. VERIFY PASS. UI mode was not opened here.
TODO(recording): the passing run and the wrong-order run on the UI mode timeline.

## Deliberate failure

"Wait after the action". In the glob test (do not commit it) replace

- old text:

  ```ts
    const reportPromise = page.waitForResponse(
      '**/api/reports/sales',
    );
    await page.getByRole('link', { name: 'Dashboard' }).click();
    const response = await reportPromise;
  ```

- new text:

  ```ts
    await page.getByRole('link', { name: 'Dashboard' }).click();
    await expect(
      page.getByRole('table', { name: 'Sales by category' }),
    ).toBeVisible();
    const response = await page.waitForResponse(
      '**/api/reports/sales',
    );
  ```

Real output on 2026-12-12, on a temporary copy, after 30.0 s: the response came and went before anyone listened.

```text
    Test timeout of 30000ms exceeded.

    Error: page.waitForResponse: Test timeout of 30000ms exceeded.
    =========================== logs ===========================
    waiting for response "**/api/reports/sales"
    ============================================================
```

## VERIFY

- Resolved: https://playwright.dev/docs/network via research/01-playwright-docs.md: `page.waitForResponse('**/...'
  | /regex/ | predicate)` started before the action. `page.waitForTimeout` is discouraged (research/01 section 7).
- Resolved: `expect(response).toBeOK()` is for API responses (`APIResponse`); on a page `Response` the matcher is
  not available (a first draft failed with it), so the test checks `response.ok()` and `response.status()`.
- Resolved: from the running app and app/README.md: the report waits `ORDERLY_REPORT_DELAY_MS` (default 3000);
  the status says `running` for `ORDERLY_REPORT_READY_MS` (default 4000) from the first call of the session; the
  report table is named "Sales by category" with four category rows; the badge `data-testid="report-status"` reads
  "Report status: Ready".
- Open: the outline says a 5-second report; Orderly's default is 3 seconds. Say "about three seconds" on camera.
