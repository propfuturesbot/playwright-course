# 4.2 Functions and arrow functions

- **Type:** demo
- **Code:** `functions.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A recipe card: `fullName(first, last)` takes two typed strings and returns a string. The same helper is written
again as an arrow function, and both give the same result. Then the shape every test uses: `test()` gets a title
and a callback, `async ({ page }) => { ... }`, an arrow function that Playwright calls later with the fixtures.
Inside it, the helper's result names a real customer, and the test checks that the link "Avery Abbot" is on the
Orderly customers page.

## Commands on camera

```sh
npx playwright test course/lessons/04-02-functions-and-arrow-functions
```

Real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › course/lessons/04-02-functions-and-arrow-functions/functions.spec.ts:15:1 › the helper names a real customer (124ms)

  1 passed (857ms)

VERIFY PASS
```

## Deliberate failure

Forget an ingredient. Edit `functions.spec.ts` (do not commit it):

- old text: `  const name = fullName('Avery', 'Abbot');`
- new text: `  const name = fullName('Avery');`

Real output of `npx tsc -p tsconfig.json --noEmit` on 2026-12-12 (on a copy named `tmp-broken.spec.ts` in this
folder, then deleted):

```text
course/lessons/04-02-functions-and-arrow-functions/tmp-broken.spec.ts(16,16): error TS2554: Expected 2 arguments, but got 1.
```

## VERIFY

- Resolved: the link "Avery Abbot" (row header of customer `cus_001`) on `/customers` from the running app's
  accessibility snapshot, 2026-12-12. `exact: true` because "Avery Abbot" must not match a longer name.
- Resolved: the callback form `test('title', async ({ page }) => { ... })` is the form used on
  https://playwright.dev/docs/writing-tests (research/01).
- Resolved: `npx eslint course/lessons/04-02-functions-and-arrow-functions` is clean.
- TODO(recording): Orderly `/customers` showing the customer; https://www.typescriptlang.org/docs/handbook/2/functions.html
  at its opening section.
