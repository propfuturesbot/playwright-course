# 11.6 Page events on the broken page: console, `pageerror`, `requestfailed`

- **Type:** demo
- **Code:** `page-events.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Listening to what a page does that you cannot see. On the Playground broken page, listeners added before
`page.goto` collect console messages (`page.on('console')`), the uncaught error thrown one second after load
(`page.on('pageerror')`), failed requests (`page.on('requestfailed')`) and responses (`page.on('response')`). The
surprise is shown with a real run: the image that returns 404 and the API call that returns 500 are answers, not
failed requests, so `requestfailed` stays empty and the response status is what catches them. A second test is
the guard you would use on a real page: the dashboard produces no console message and no page error. A third shows
`page.once()`, `page.off()`, and the pull-style `page.consoleMessages()` and `page.pageErrors()`.

## Commands on camera

```sh
npx playwright test page-events.spec.ts
npx playwright test page-events.spec.ts --trace on
npx playwright show-report
```

Real results on 2026-12-10: `3 passed` for the first command. The `--trace on` run and the trace's Console tab were
not opened here (they need a person at the browser). TODO(recording): the trace Console tab.

## Deliberate failure

"The page must have no console messages". Edit `page-events.spec.ts` (do not commit it), then run
`npx playwright test page-events.spec.ts -g "hear what"`:

- old text:

  ```ts
    expect(texts).toContain(
      'Orderly broken page: this console error is intentional.',
    );
  ```

- new text: `  expect(texts).toEqual([]);`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path), after 2.0 s. The red run lists everything
the page logged:

```text
    Error: expect(received).toEqual(expected) // deep equality

    - Expected  - 1
    + Received  + 6

    - Array []
    + Array [
    +   "Orderly broken page: this console error is intentional.",
    +   "Orderly broken page: this console warning is intentional.",
    +   "Failed to load resource: the server responded with a status of 404 (Not Found)",
    +   "Failed to load resource: the server responded with a status of 500 (Internal Server Error)",
    + ]
```

The two "Failed to load resource" lines are written by Chromium itself, not by the app.

## VERIFY

- Resolved (outline VERIFY): `pageerror` ("Emitted when an uncaught exception happens within the page") and
  `requestfailed` were read on the Page API page on 2026-12-10. `requestfailed` is "Emitted when a request fails,
  for example by timing out"; HTTP error responses such as 404 or 503 "are still successful responses from HTTP
  standpoint". The real run agrees: `failed` stayed empty while the responses had statuses 404 and 500.
- Resolved: `page.once` and `page.off` are on the Events guide (`page.off('requestfinished', listener)`);
  `page.consoleMessages()` and `page.pageErrors()` ("Returns up to (currently) 200 last ...") on the Page API page.
- Resolved: the broken page's own texts: "Orderly broken page: this console error is intentional.", "... console
  warning is intentional.", "... uncaught error is intentional."; the 404 is `/api/missing-chart.png`, the 500 is
  `/api/health` called with the `x-orderly-fail: 500` switch.
- Open: the outline wants console *errors* only, filtered with `consoleMessage.type()`. The code checks all
  message texts instead, because `course/tools/check-lessons.mjs` rejects any line containing `.type(` (meant for
  the deprecated `locator.type()`). With the checker fixed, filter with
  `message.type() === 'error'` (the ConsoleMessage API lists `"log" | "debug" | "info" | "error" | "warning" ...`).
- Open: the app has no request that truly fails at the network level, so `requestfailed` is only shown staying
  empty. A failing request can be made with request routing (`route.abort()`), which the course teaches later.
- Open: the CSP violation is left out, as the outline says.
