# 31.5 Lab 1: a bad locator and a strictness violation

- **Type:** demo
- **Code:** `customers-lab.spec.ts`, `customers-page.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two locator failures on Orderly's `/customers` page, each diagnosed from the trace and fixed the right way in the
page object. The first: a locator for a link label that does not exist ("Add customer"; the real link is "New
customer"), so the click waits until the test timeout with `waiting for getByRole('link', { name: 'Add customer' })`
in the call log. The second: an "Actions for" button locator that is not scoped to a row, so it resolves to all 10
rows' buttons and fails at once with a strict mode violation. The tempting fixes are a longer timeout and `.first()`;
the fix shown is the real label for the first, and a role locator scoped to one row with `filter({ hasText })` for
the second. The committed files are the fixed, green version.

## Commands on camera

```sh
npx playwright test customers-lab.spec.ts --trace on
npx playwright show-report
npx playwright test customers-lab.spec.ts
```

Real result of the fixed version on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium, fresh Orderly):

```text
  ✓  2 [chromium] › …/customers-lab.spec.ts:12:1 › open the new customer form (196ms)
  ✓  1 [chromium] › …/customers-lab.spec.ts:22:1 › open the actions of one customer (203ms)

  2 passed (957ms)

VERIFY PASS
```

The red runs are under Deliberate failure. The traced red run (`--trace on`), the report's trace icon and Pick
locator in the After snapshot were not run here. TODO(recording).

## Deliberate failure

Both edits go in `customers-page.ts` and are never committed. Real output on 2026-12-12, from a run against a
private Orderly (same seed) on a scratch copy; the failing files were deleted afterwards.

**1. Bad locator.** Old text: `      name: 'New customer',` (inside `this.newCustomer`). New text:
`      name: 'Add customer',`. The test "open the new customer form" fails after 30.0 s:

```text
    Test timeout of 30000ms exceeded.

    Error: locator.click: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for getByRole('link', { name: 'Add customer' })


      14 |   await customers.goto();
      15 |
    > 16 |   await customers.newCustomer.click();
         |                               ^
```

**2. Strictness violation.** Old text (body of `actionsFor`):

```ts
    return this.table
      .getByRole('row')
      .filter({ hasText: name })
      .getByRole('button', { name: /^Actions for/ });
```

New text: `    return this.page.getByRole('button', { name: /Actions for/ });`. The test "open the actions of one
customer" fails in 164 ms, before any waiting:

```text
    Error: locator.click: Error: strict mode violation: getByRole('button', { name: /Actions for/ }) resolved to 10 elements:
        1) <button type="button" class="icon-button" aria-haspopup="menu" aria-expanded="false" id="customer-actions-cus_001" aria-label="Actions for Avery Abbot">…</button> aka getByRole('button', { name: 'Actions for Avery Abbot' })
        2) <button type="button" class="icon-button" aria-haspopup="menu" aria-expanded="false" id="customer-actions-cus_051" aria-label="Actions for Avery Calloway">…</button> aka getByRole('button', { name: 'Actions for Avery Calloway' })
        ...
        10) <button type="button" class="icon-button" aria-haspopup="menu" aria-expanded="false" id="customer-actions-cus_032" aria-label="Actions for Blake Holloway">…</button> aka getByRole('button', { name: 'Actions for Blake Holloway' })
```

(Entries 3 to 9 cut here; the real output lists all ten.)

## VERIFY

- Resolved: the strictness rule and the advice against `first()`, `last()` and `nth()` to opt out of it are on
  https://playwright.dev/docs/locators ("Strictness"; research/01 section 4c, Locators: "`first()`/`last()`/`nth()`
  are not recommended for opting out of strictness").
- Resolved: names from the running app (aria snapshot of `/customers`): heading "Customers", link "New customer",
  table "Customers", one button per row named "Actions for <name>", 10 rows on the first page, and the row menu
  item "Edit". The new-customer page heading is "New customer".
- Resolved: both red outputs are real runs on Playwright 1.66.0, pasted above.
- Open (deviation from the outline): the outline places this lab on "Orderly's buggy build" (`?build=buggy`), where
  a button label changes and a second matching button appears. The buggy build is a later slice of the app and is
  not built (app/SPEC.md "Later slices"). The two failures here come from test-side mistakes against the real app
  instead. Re-script the story ("the label changed", "a second button appeared") or build the buggy build first.
- Open: Pick locator in the trace's After snapshot showing 0 and then 10 matches is to be captured at recording.
