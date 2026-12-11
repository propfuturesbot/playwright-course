# 11.7 `evaluate`, and why handles are discouraged

- **Type:** demo
- **Code:** `evaluate.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`page.evaluate()` for the things no user action can do. First, reading a value only the browser knows
(`window.innerWidth`). Second, switching on Orderly's fault switch: the web app sends `x-orderly-fail` on its own
API calls when `orderly.fail` is in `localStorage`, so the test writes it with `evaluate`, passing the key and value
as the argument, reloads, and checks the sales report's error message with a locator; then reads the value back
the same way. Third, the handle comparison: a locator found before a reload still works after it, while the legacy
`page.$()` handle code fails (shown as an edit, never committed).

## Commands on camera

```sh
npx playwright test evaluate.spec.ts
npx playwright test evaluate.spec.ts --ui
```

Real result of the first command on 2026-12-10: `3 passed`. The `--ui` run is interactive and was not run here.

## Deliberate failure

Edit 1, the closure mistake from the Evaluating page (do not commit it), run
`npx playwright test evaluate.spec.ts -g "fault"`:

- old text:

  ```ts
    await page.evaluate(
      ([name, value]) => localStorage.setItem(name, value),
      [key, '503'],
    );
  ```

- new text: `  await page.evaluate(() => localStorage.setItem(key, '503'));`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path). The function runs in the browser, where
`key` does not exist:

```text
    Error: page.evaluate: ReferenceError: key is not defined
        at eval (eval at evaluate (:377:30), <anonymous>:1:28)
        at UtilityScript.evaluate (<anonymous>:379:16)
        at UtilityScript.<anonymous> (<anonymous>:1:47)
```

Edit 2, the "don't do this" handle code, run `npx playwright test evaluate.spec.ts -g "heading"`:

- old text:

  ```ts
    const heading = page.getByRole('heading', { level: 1 });
    await page.reload();
    await expect(heading).toHaveText('Dashboard');
  ```

- new text:

  ```ts
    const heading = await page.$('h1');
    await page.reload();
    expect(await heading?.textContent()).toBe('Dashboard');
  ```

Real output on 2026-12-10: the handle points at an element of the page before the reload.

```text
    Error: elementHandle.textContent: Execution context was destroyed, most likely because of a navigation
    Call log:
      - waiting for locator(':scope')


      40 |   const heading = await page.$('h1');
      41 |   await page.reload();
    > 42 |   expect(await heading?.textContent()).toBe('Dashboard');
```

Without the reload line, the same handle code passed 10 of 10 times (`--repeat-each=10`): handle code often works
until the page changes under it, which is the point the Handles page makes.

## VERIFY

- Resolved: `page.evaluate(fn, arg)` and the wrong/correct closure example are on the Evaluating page; "ElementHandle
  is discouraged, use Locator objects and web-first assertions instead" and "a handle points at one element; a
  locator re-resolves" are on the Handles page (research file, "Evaluating JavaScript" and "Handles"). The Page API
  page shows an array argument destructured in the function (`([x, y]) => ...`, `[7, 8]`).
- Resolved: the switch is documented in `app/README.md` ("Delay and fault switches"). With `orderly.fail` set to
  `503`, the dashboard shows an alert that starts "Sales report failed to load" (real run). `localStorage` belongs to
  the test's own browser context, so the switch cannot leak into other tests.
- Resolved: `window.innerWidth` is 1280 because the `chromium` project uses the `Desktop Chrome` device (viewport
  1280 by 720).
- Open: the outline's "stored preference" does not exist in the built app (it stores no user preferences); the
  fault switch in `localStorage` is used instead.
- Open: the repository's lint includes `eslint-plugin-playwright`'s recommended rules; whether
  `playwright/no-unsafe-references` flags edit 1 in the editor was not checked.
