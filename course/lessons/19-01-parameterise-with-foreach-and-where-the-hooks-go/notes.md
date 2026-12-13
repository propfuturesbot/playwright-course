# 19.1 Parameterise with `forEach`, and where the hooks go

- **Type:** demo
- **Code:** `quantity.spec.ts`, `per-user.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One test body, many inputs. `quantity.spec.ts` loops over five invalid quantities for the Orderly order form
(`/orders/new`) and generates one test per row, each with a unique title. Every test checks the inline error the
way the page links it: `aria-invalid="true"` on the Quantity spinbutton and the error text as its accessible
description. The `beforeEach` sits outside the `forEach`, so it is registered once; a counter proves it runs once
per test. `per-user.spec.ts` shows the other placement from the docs: a `test.describe` inside the loop, with its
own `beforeEach`, for hooks that differ per iteration (signed in as admin, then as manager).

## Commands on camera

```sh
npx playwright test quantity.spec.ts per-user.spec.ts --list
npx playwright test quantity.spec.ts per-user.spec.ts
npx playwright show-report
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium): `7 passed (1.1s)`, titles
`quantity zero is refused`, `quantity more than 999 is refused`, `quantity a fraction is refused`,
`quantity negative is refused`, `quantity empty is refused`, `as admin › a whole quantity is accepted`,
`as manager › a whole quantity is accepted`. VERIFY PASS. The HTML report was not opened here.
TODO(recording): the report with one named test per row.

## Deliberate failure

"The hook in the wrong place". In `quantity.spec.ts` (do not commit it) cut the `test.beforeEach(...)` and
`test.afterEach(...)` blocks and paste them as the first lines inside
`invalidQuantities.forEach(({ name, quantity }) => {`. Then run
`npx playwright test quantity.spec.ts -g zero`.

Real output on 2026-12-12, on a temporary copy of the file:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 1
    Received: 5

      31 |   test(`quantity ${name} is refused`, async ({ page }) => {
    > 32 |     expect(hookRuns).toBe(1);
```

Five rows register five `beforeEach` hooks at file level, and every one of them runs before every test.

## VERIFY

- Resolved: https://playwright.dev/docs/test-parameterize read on 2026-12-12: loop with `forEach` and a unique
  title per test; "Most of the time you should put `beforeEach`, `beforeAll`, `afterEach` and `afterAll` hooks
  outside of `forEach`"; per-iteration hooks go inside a `describe()` in the loop. Same in
  research/01-playwright-docs.md (Parameterize tests).
- Resolved: `toHaveAccessibleDescription()` is in the assertion list of research/01-playwright-docs.md.
- Resolved: from the running app: spinbutton "Quantity", button "Place order", combobox "Customer"; the error text
  "Quantity must be a whole number from 1 to 999." for 0, 1000, 2.5, -3 and an empty field; 5 gives no error.
- Open: none.
