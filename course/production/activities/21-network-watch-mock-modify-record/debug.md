# Debugging session 21: The patch that never fired

## The situation

The test patches Orderly's real customers answer with `route.fetch()`: it keeps only the first customer and renames it "Patched Customer". The table should then say "Showing 1 to 1 of 1 customers". It fails every time: the real list of 60 customers is shown.

## Your task

Find out why the test fails, fix `debug/broken.spec.ts` with the smallest change, and explain the cause in one or two
sentences. Run it from the repository root (the shared config starts Orderly for you):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 21-network-watch-mock-modify-record/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test('the customers table shows our patched answer', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });

  // Keep the real answer, but only its first customer, renamed.
  await page.route('**/api/customers', async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    const first = { ...json.items[0], name: 'Patched Customer' };
    await route.fulfill({
      response,
      json: { ...json, items: [first], total: 1 },
    });
  });

  await page.goto('/customers');
  await expect(
    page.getByText('Showing 1 to 1 of 1 customers'),
  ).toBeVisible();
  await expect(
    page.getByRole('rowheader', { name: 'Patched Customer' }),
  ).toBeVisible();
});
```

## Hints

1. Add a `console.log` inside the handler. Does it ever print?
2. Find the request in the trace (`trace: 'retain-on-failure'` is on) or with `page.on('request')`. What is the full URL?
3. Lecture 21.6 counts how often `**/api/customers` fires on this page.

## Questions

1. Why does `**/api/customers` not match the customers request?
2. Give one glob and one regular expression that would match it.
3. Why does this test use `route.fetch()` and `fulfill({ response, json })` instead of a fully hand-written JSON answer?

## Solution

```ts
  // The real URL has a query string: ?page=1&pageSize=10&...
  await page.route('**/api/customers?**', async (route) => {
```

The customers page calls `/api/customers?page=1&pageSize=10&sort=name&order=asc`. A glob must match the whole URL, query string included, so `**/api/customers` fired 0 times and the real answer went through untouched. `**/api/customers?**` matches: `?` is a literal question mark and `**` matches the rest (Lecture 21.6). The handler itself was right: fetch the real response, change it, fulfill with `response` and `json` (Lecture 21.5).

## Answers to the questions

1. A glob must match the entire URL, and the real URL ends with a query string that `**/api/customers` does not cover (Lecture 21.6).
2. Glob: `**/api/customers?**`. Regular expression: `/\/api\/customers\?/` (Lecture 21.6 uses `/\/api\/customers\?.*sort=/`).
3. Patching keeps the real shape of the answer and changes only what the test needs, so it does not drift from the real API (Lectures 21.5, 21.9).

## Verified runs

2026-12-13, Playwright 1.66.0, Chromium, `ORDERLY_PORT=4253` (paths shortened). `broken.spec.ts`:

```text
Running 1 test using 1 worker
  ✘  1 21-network-watch-mock-modify-record/debug/broken.spec.ts:3:1 › the customers table shows our patched answer (5.2s)
  1) 21-network-watch-mock-modify-record/debug/broken.spec.ts:3:1 › the customers table shows our patched answer 
    Error: expect(locator).toBeVisible() failed
    Locator: getByText('Showing 1 to 1 of 1 customers')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
    Call log:
      - Expect "toBeVisible" getByText('Showing 1 to 1 of 1 customers') with timeout 5000ms
      - waiting for getByText('Showing 1 to 1 of 1 customers')
      20 |   await expect(
      21 |     page.getByText('Showing 1 to 1 of 1 customers'),
    > 22 |   ).toBeVisible();
         |     ^
      23 |   await expect(
      24 |     page.getByRole('rowheader', { name: 'Patched Customer' }),
      25 |   ).toBeVisible();
        at 21-network-watch-mock-modify-record/debug/broken.spec.ts:22:5
  1 failed
    21-network-watch-mock-modify-record/debug/broken.spec.ts:3:1 › the customers table shows our patched answer 
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
Running 3 tests using 3 workers
  ✓  2 21-network-watch-mock-modify-record/debug/fixed.spec.ts:3:1 › the customers table shows our patched answer (163ms)
  3 passed (1.4s)
```
