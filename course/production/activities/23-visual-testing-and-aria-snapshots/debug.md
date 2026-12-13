# Debugging session 23: The regex that lost its backslash

## The situation

The test should check the structure of Orderly's customers page with an inline aria snapshot: the heading, the "New
customer" link and the "Showing 1 to 10 of N customers" paragraph, where N may change, so it is matched with a
regex. The page looks right, yet the assertion fails on every run with a long diff.

## Your task

Find the one character that is wrong and fix it. Run against a local Orderly:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4254 npx playwright test -c course/production/activities 23-visual-testing-and-aria-snapshots/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Sign in without the form: the cookie lands in the browser.
  const login = await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  expect(login.ok()).toBe(true);
});

// The count may change, so the paragraph is matched by a regex.
test('the customers page has its heading, link and count', async ({
  page,
}) => {
  await page.goto('/customers');

  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Customers" [level=1]
    - link "New customer":
      - /url: /customers/new
    - paragraph: /Showing 1 to 10 of \d+ customers/
  `);
});
```

## Hints

1. The diff is long because the received side is the whole `main` tree. Ignore it and look at the lines marked `-`
   (expected). Is the expected template exactly what you wrote?
2. Look closely at the expected paragraph line. Something is missing from the regex.
3. The template is a JavaScript template literal. What does a template literal do with `\d`?

## Questions

1. Why is the received side of the diff so much longer than the expected side, and why does that not make the test
   fail on its own?
2. Why does the test use a regex for the paragraph at all?
3. After the fix, would the test still pass if a sixth link appeared inside `main`? Why?

## Solution

```diff
-    - paragraph: /Showing 1 to 10 of \d+ customers/
+    - paragraph: /Showing 1 to 10 of \\d+ customers/
```

In a JavaScript template literal `\d` is not an escape for a digit: the backslash is dropped, so the matcher reads
`/Showing 1 to 10 of d+ customers/` (one or more letter d's), which never matches "60". The failure output shows it:
the expected line is `paragraph: /Showing 1 to 10 of d+ customers/`. Inside a template literal the regex is written
`\\d+`; the template the matcher reads is then `\d+` (Lecture 23.5).

## Answers to the questions

1. On failure the diff prints the full received tree of `main` (the filters, the table and so on). A template is a
   constraint, not a dump: the parts it leaves out are allowed, so the extra lines alone do not fail the test
   (Lecture 23.5).
2. The template must hold whatever the count is. A regex name keeps the rest of the line strict while the number may
   change (Lecture 23.5).
3. Yes. The default matching is `contain`, so extra children pass. To fail on a stray child, add `/children: equal`
   (Lecture 23.6).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly on port 4254 (in-memory database, seed date 2026-01-15).

Broken:

```text
    Error: expect(locator).toMatchAriaSnapshot(expected) failed
    Locator: getByRole('main')
    Timeout: 5000ms
    - Expected  -   4
    + Received  + 191
    ...
    - - paragraph: /Showing 1 to 10 of d+ customers/
    ...
    +   - paragraph: Showing 1 to 10 of 60 customers

  1 failed
```

Fixed, `--repeat-each=3`:

```text
  3 passed (1.4s)
```
