# 9.4 Waiting for the network: `waitForResponse` started before the action

- **Type:** demo
- **Code:** `wait-for-response.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

First the UI is enough: after clicking "Dashboard", the "Loading sales report" spinner shows and the "Sales by
category" table appears about 3 seconds later; the assertion waits. When the test needs the response itself: start
`page.waitForResponse()` without `await`, click, then await it. Shown with a glob (`**/api/widgets/rates`), a regular
expression and a predicate function (the slow `/api/reports/sales`).

## Commands on camera

```sh
npx playwright test wait-for-response.spec.ts
npx playwright test wait-for-response.spec.ts --ui
```

Real result on 2026-12-10: `3 passed`.

## Deliberate failure

The wrong order: click first, then start waiting. Edit `wait-for-response.spec.ts` (do not commit it):

- old text:
  ```
    // 1. Start waiting. No await here.
    const ratesPromise = page.waitForResponse('**/api/widgets/rates');
    // 2. Do the thing that sends the request.
    await page.getByRole('link', { name: 'Dashboard' }).click();
    // 3. Now await the response.
    const rates = await ratesPromise;
  ```
- new text:
  ```
    await page.getByRole('link', { name: 'Dashboard' }).click();
    const rates = await page.waitForResponse('**/api/widgets/rates');
  ```

This is a race, and the real runs show it: on 2026-12-10 the edited test ran 13 times on a temporary copy and hung 3
times; the other 10 passed. When it hangs, the output is:

```text
    Test timeout of 30000ms exceeded.

    Error: page.waitForResponse: Test timeout of 30000ms exceeded.

    =========================== logs ===========================
    waiting for response "**/api/widgets/rates"
    ============================================================
```

On camera, run it with `--repeat-each=10` to show both outcomes. Never say it "always hangs".

## VERIFY

- Resolved (outline VERIFY): endpoint paths from `app/server/CONTRACT-NOTES.md`: `GET /api/reports/sales` (about 3
  seconds), `GET /api/reports/status`, `GET /api/widgets/rates` (`{ base: "USD", ... }`). The dashboard calls all
  three on load (`app/web/src/pages/Dashboard.tsx`).
- Resolved: `page.waitForResponse('**/api/fetch_data' | /regex/ | predicate)` started before the action (Network
  guide); "start waiting before the action, no `await` until after" (Events guide); glob rules (`**`, whole URL) from
  the Network guide.
- Resolved: names from the running app: link "Dashboard", progressbar "Loading sales report", table "Sales by
  category" (4 category rows).
- Open: the UI mode Network tab needs a person at the screen.
