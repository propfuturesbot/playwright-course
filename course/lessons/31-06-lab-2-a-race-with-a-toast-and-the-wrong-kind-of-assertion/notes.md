# 31.6 Lab 2: a race with a toast and the wrong kind of assertion

- **Type:** demo
- **Code:** `order-toast.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's "Order ORD-1041 placed" toast lives for 4 seconds (`DEFAULT_DURATION = 4000` in the app's
`Toasts.tsx`). The test places an order in a fresh workspace, then marks it paid while every API call is slowed to
4.5 seconds with the app's `orderly.delay` switch. Two wrong assertions are shown red: one reads the toast once with
`isVisible()` right after the click, before the API has answered (too early, and it never retries); one checks the
toast after the slow "Mark paid" step (too late, the toast has gone). The fix is one web-first assertion,
`await expect(toasts).toContainText(...)`, placed right after the click that shows the toast. `--repeat-each`
proves the bad versions fail and the fix passes every time.

## Commands on camera

```sh
npx playwright test order-toast.spec.ts --repeat-each 10
npx playwright test order-toast.spec.ts --trace on
```

Real results on 2026-12-12:

- `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `1 passed (5.9s)`, `VERIFY PASS`.
- `--repeat-each 10` on the fixed test, against a private Orderly with the repo's `webServer` settings (in-memory,
  seed day 2026-01-15): `··········` and `10 passed (11.3s)`.
- The `--trace on` run and the trace timeline were not opened here. TODO(recording).

## Deliberate failure

Both edits are in `order-toast.spec.ts` and are never committed. Real runs on 2026-12-12 against a private Orderly
(same seed), scratch copies deleted afterwards.

**1. Too early, read once.** Old text: `  await expect(toasts).toContainText('Order ORD-1041 placed');`. New text:

```ts
  expect(
    await toasts.getByText('Order ORD-1041 placed').isVisible(),
  ).toBe(true);
```

With `--repeat-each 10`: `FFFFFFFFFF` and `10 failed`. Each failure:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false
```

**2. Too late.** Delete the line `  await expect(toasts).toContainText('Order ORD-1041 placed');` and add the same line
at the end of the test, after the `Status: Paid` check. With `--repeat-each 10`: `FFFFFFFFFF` and `10 failed`:

```text
    Error: expect(locator).toContainText(expected) failed

    Locator: getByRole('status', { name: 'Notifications' })
    Expected substring: "Order ORD-1041 placed"
    Received string:    ""
    Timeout: 5000ms

    Call log:
      - Expect "toContainText" getByRole('status', { name: 'Notifications' }) with timeout 5000ms
      - waiting for getByRole('status', { name: 'Notifications' })
        11 × locator resolved to <div role="status" aria-live="polite" class="toast-region" aria-label="Notifications">…</div>
           - unexpected value "Order ORD-1041 is now paid"
        3 × locator resolved to <div role="status" aria-live="polite" class="toast-region" aria-label="Notifications"></div>
          - unexpected value ""
```

The call log itself tells the story: by the time the check ran, the region held only the later "is now paid" toast,
then nothing.

## VERIFY

- Resolved: https://playwright.dev/docs/best-practices says to use web-first assertions and not
  `expect(await page.getByText('welcome').isVisible()).toBe(true)`; https://playwright.dev/docs/test-assertions
  lists `toContainText()` and `toBeVisible()` as auto-retrying and warns that non-retrying assertions on async page
  state "can lead to a flaky test" (research/01, Assertions and Best Practices).
- Resolved: `--repeat-each <N>` is a `test` CLI option (research/01, Command line).
- Resolved from the app: toast region `role="status"` named "Notifications"; toast texts "Order ORD-1041 placed"
  and "Order ORD-1041 is now paid"; dialog "Place order?"; buttons "Place order" and "Mark paid"; text
  "Status: Placed" / "Status: Paid"; the `orderly.delay` localStorage switch (app README).
- Open: the outline says the too-early check "passes on a fast laptop and fails on CI". Here it failed 10 of 10 on
  the laptop, because the toast only appears after the API answers (measured: about 60 ms after the confirm click).
  Narrate it as "reads the page once, before the answer", not as a laptop/CI difference.
- Open (deviation): the outline's toast race is not from Orderly's buggy build (this lesson predates it, 2026-12-13);
  it comes from the test-side mistakes above. The trace timeline showing the toast's short range is captured at recording.
