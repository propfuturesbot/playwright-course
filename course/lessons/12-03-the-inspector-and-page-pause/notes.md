# 12.3 The Inspector and `page.pause()`

- **Type:** demo
- **Code:** `order-form.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Debugging the Orderly order form test with the Playwright Inspector. `--debug` opens the browser headed with the
Inspector, sets the default timeout to 0 and runs tests one by one. On camera: start at the test's line, step over
each action, read the actionability log of a click (visible, enabled, stable, scrolled into view), edit a locator
in the Pick Locator field and watch the browser highlight it, then add one `await page.pause()` and press Resume to
run straight to it. The pause is an on-camera edit and is never committed.

## Commands on camera

```sh
npx playwright test course/lessons/12-03-the-inspector-and-page-pause/order-form.spec.ts:4 --debug
npx playwright test course/lessons/12-03-the-inspector-and-page-pause/order-form.spec.ts:4 --project=chromium --debug
npx playwright test course/lessons/12-03-the-inspector-and-page-pause/order-form.spec.ts --debug
```

- Line 4 is the line of the `test(` call. Real check on 2026-12-10:
  `npx playwright test course/lessons/12-03-the-inspector-and-page-pause/order-form.spec.ts:4 --project=chromium --list`
  listed exactly `order-form.spec.ts:4:1 › the order form adds up a line`.
- Headless check on 2026-12-10: `npx playwright test course/lessons/12-03-the-inspector-and-page-pause` gave
  `1 passed`.
- The `--debug` runs open a headed browser and wait for a person; they were not run here.
  TODO(recording): the Inspector window, its toolbar (step over, resume, pause) and its log.

On-camera edit for `page.pause()` (do not commit it):

- old text:

  ```ts
    await page.getByRole('button', { name: 'Increase' }).click();
  ```

- new text:

  ```ts
    await page.pause();
    await page.getByRole('button', { name: 'Increase' }).click();
  ```

Run the third command, press Resume once: the test runs to the pause and stops before "Increase".

Live-edit for the Pick Locator field: type `getByRole('button', { name: 'Decrease' })`. On a quantity of 1 the
"Decrease" button is disabled, which shows in the highlight (the app's snapshot lists `button "Decrease"
[disabled]`).

## Deliberate failure

None.

## VERIFY

- Resolved: what `--debug` changes is from the Debugging page (research file, "Debugging Tests"): headed browser,
  default timeout 0, tests one by one, `file:line` and `--project` variants. The command-line page adds that
  `--debug` is a shortcut for `PWDEBUG=1` plus `--timeout=0 --max-failures=1 --headed --workers=1`.
- Resolved: `page.pause()` "requires Playwright to be started in a headed mode" (Page API page, read on
  2026-12-10).
- Resolved: labels come from the running app: combobox "Customer" with options such as "Avery Abbot", combobox
  "Product" with the option "Standing desk ($429.00)", buttons "Increase" and "Decrease", spinbutton "Quantity",
  test id `order-total` (listed in `app/web/TESTIDS.md`). Two standing desks give `$858.00` in a real run.
- Open: the outline asks to "read the actionability logs while a click waits". No click in this test waits for
  long. If a waiting click is wanted on camera, use the Playground waiting page (button enabled after 3 s) in a
  later take. TODO(recording).
- Resolved: in a normal headless run the pause does nothing. Real run on 2026-12-10 of the edited file on a
  temporary copy, without `--debug`: `1 passed` in 309 ms. So a forgotten pause does not break CI, it silently
  does nothing there and stops every local `--debug` or headed run.
- Resolved: the repository's lint flags the edit. `npx eslint` on the edited text (piped through `--stdin`, file
  not changed) on 2026-12-10: `19:9  warning  Unexpected use of page.pause()  playwright/no-page-pause`. A
  warning, not an error, so `npm run check` would still pass: the review has to catch it.
