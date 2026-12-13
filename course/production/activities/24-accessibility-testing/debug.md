# Debugging session 24: The known issue that was not excluded

## The situation

The shop page has one known accessibility issue, ticketed: the cart link's accessible name does not contain its
visible text. The test should skip only that element and still check everything else, so it stays green until a new
issue appears. Instead it fails on every run with the very issue it meant to skip.

## Your task

Read the violation in the failure, find why the exclusion does not apply, and fix it with the smallest change. Run
against a local Orderly:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4254 npx playwright test -c course/production/activities 24-accessibility-testing/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Known issue, ticket filed: the cart link's accessible name
// does not contain its visible text. Skip only that element,
// keep checking everything else on the shop page.
test('the shop, apart from the known cart link issue', async ({
  page,
}) => {
  await page.goto('/shop');
  await expect(page.getByRole('heading', { name: 'Shop' })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('.cart')
    .analyze();

  expect(results.violations).toEqual([]);
});
```

## Hints

1. Find the `"id"` and the `"target"` of the violation in the diff.
2. `exclude` takes a CSS selector. Does `.cart` match the element in the `"html"` line?
3. Would `disableRules` be a better fix here? Think about a second element with the same problem next month.

## Questions

1. What is the difference between fixing this with `exclude` and with `disableRules`?
2. The test waits for the "Shop" heading before `analyze()`. What could go wrong without that wait?
3. A green run of the fixed test: does it mean the shop page is accessible?

## Solution

```diff
-    .exclude('.cart')
+    .exclude('.store-cart')
```

The violation's target is `.store-cart` (`<a class="store-cart" aria-label="Cart, 0 items" href="/cart">`). The
selector `.cart` matches nothing, so nothing was excluded and the known violation `label-content-name-mismatch`
is still reported. Take the selector from the violation's `target`, as the lesson does (Lectures 24.2, 24.3).

## Answers to the questions

1. `exclude('.store-cart')` skips that one element; every other element is still checked by every rule.
   `disableRules(['label-content-name-mismatch'])` switches the rule off for the whole page, so a new element with
   the same problem would pass unnoticed (Lecture 24.3).
2. `analyze()` scans the page as it is at that moment; without the wait it could scan a half-loaded page and miss
   problems (Lecture 24.2).
3. No. It means axe found no violations of the selected WCAG rules on the rest of the page. Automated checks catch
   only some problems and must be combined with manual assessment and user testing (Lecture 24.1).

## Verified runs

2026-12-13, Playwright 1.66.0, `@axe-core/playwright` 4.14.1, chromium, Orderly on port 4254 (in-memory database,
seed date 2026-01-15).

Broken:

```text
    Error: expect(received).toEqual(expected) // deep equality
    - Expected  -  1
    + Received  + 40
    ...
    +     "id": "label-content-name-mismatch",
    +     "impact": "serious",
    ...
    +         "html": "<a class=\"store-cart\" aria-label=\"Cart, 0 items\" href=\"/cart\" data-discover=\"true\">",
    ...
    +         "target": Array [
    +           ".store-cart",
    +         ],

  1 failed
```

Fixed, `--repeat-each=3`:

```text
  3 passed (1.7s)
```
