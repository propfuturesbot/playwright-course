# 10.4 Negation and the `expect(await x.isVisible())` anti-pattern

- **Type:** demo
- **Code:** `disappearing.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

How to assert that something has gone. The brief toast on the Playground dialogs page vanishes after 1.5 seconds:
`await expect(toast).toBeHidden()` waits for it, and `.not` on a web-first assertion
(`await expect(toasts).not.toContainText('Copied to clipboard')`) keeps retrying in the same way. The same idea on
the slow dashboard: the "Loading sales report" spinner is hidden once the report arrives, about 3 seconds after
load. The anti-pattern `expect(await toast.isVisible()).toBe(false)` is shown as an edit, never committed.

## Commands on camera

```sh
npx playwright test disappearing.spec.ts
npx playwright test disappearing.spec.ts --repeat-each=5
```

Real results on 2026-12-10: `2 passed` (the toast test about 2.0 s, the spinner test about 3.5 s), and with
`--repeat-each=5`: `10 passed (6.3s)`.

## Deliberate failure

Edit 1, the toast (do not commit it), run `npx playwright test disappearing.spec.ts -g toast --repeat-each=5`:

- old text: `  await expect(toast).toBeHidden();`
- new text: `  expect(await toast.isVisible()).toBe(false);`

Edit 2, the spinner, run `npx playwright test disappearing.spec.ts -g spinner --repeat-each=10`:

- old text: `  await expect(spinner).toBeHidden();`
- new text: `  expect(await spinner.isVisible()).toBe(false);`

Real results on 2026-12-10, on a temporary copy (`…` is the copy's path): edit 1 gave `5 failed`, edit 2 gave
`10 failed`, each run in about 250 ms. `isVisible()` answers at that instant, while the toast and the spinner are
still on screen. First failure of edit 1:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: false
    Received: true

      22 |
      23 |   // Both lines keep checking until the toast has gone.
    > 24 |   expect(await toast.isVisible()).toBe(false);
         |                                   ^
      25 |   await expect(toasts).not.toContainText('Copied to clipboard');
```

Edit 2 printed the same message at line 34 (`expect(await spinner.isVisible()).toBe(false);`).

## VERIFY

- Resolved: the Best Practices page shows `expect(await page.getByText('welcome').isVisible()).toBe(true)` as the
  thing not to do and the web-first form as the fix (research file, "Best Practices").
- Resolved: the toast region is `status "Notifications"`, the toast text "Copied to clipboard", the spinner
  `progressbar "Loading sales report"`, the report table "Sales by category" (accessibility snapshots of the
  running app, 2026-12-10). The brief toast lasts 1.5 s by the app's own text and code.
- Resolved: the repository's lint warns on `await expect(toast).not.toBeVisible()`:
  `playwright/no-useless-not` ("Use toBeHidden() instead"), seen in a real `npx eslint` run on 2026-12-10. That is
  why `.not` is shown on `toContainText` and the visibility check uses `toBeHidden()`. `.not.toBeVisible()` works;
  it is only the longer way to write `toBeHidden()`.
- Open: the outline expects the anti-pattern to "pass or fail by luck". On this machine it failed every time
  (15 of 15). It could pass by luck on a page where the element is slow to appear, which is worse: a green test
  that checked nothing. Say that instead of claiming a flaky result.
