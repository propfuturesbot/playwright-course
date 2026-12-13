# Debugging session 25: The mock the service worker never saw

## The situation

Orderly's offline catalog (`/offline/`) has a service worker that fetches `/api/store/products` for the page. The
test should replace the real catalog with one made-up product, "Test desk", so the table has a header row and one
product row. The route is set up before `page.goto`, yet the page shows the full real catalog on every run.

## Your task

Find out why the mock is never used and fix the test. Run against a local Orderly:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4254 npx playwright test -c course/production/activities 25-advanced-browser-features/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// The offline catalog (/offline/) has a service worker that
// fetches /api/store/products for the page. We want the page
// to show one made-up product instead of the real catalog.
test('the catalog shows the mocked product', async ({ page }) => {
  await page.route('**/api/store/products*', (route) =>
    route.fulfill({
      json: {
        items: [{ name: 'Test desk', category: 'Test', price: 100 }],
      },
    }),
  );
  await page.goto('/offline/');

  const catalog = page.getByRole('table', { name: 'Catalog' });
  await expect(catalog.getByRole('row')).toHaveCount(2);
  await expect(catalog).toContainText('Test desk');
});
```

## Hints

1. "Received: 9" is the header plus the 8 real products. So the real API answered. Who made the request that
   reached the network: the page or the service worker?
2. Where does Playwright report the requests a service worker makes: on the page or on the browser context?
3. The lesson's mock checks one property of `route.request()` before it fulfils. Which one, and why?

## Questions

1. Why is `page.route` the wrong place for this mock?
2. In the fixed test, what happens to a catalog request that is not owned by the worker, and why let it through?
3. This test runs in the `Desktop Chrome` project. Would it work in Firefox or WebKit?

## Solution

```ts
test('the catalog shows the mocked product', async ({
  page,
  context,
}) => {
  // Worker requests are seen on the context, not on the page.
  await context.route('**/api/store/products*', (route) => {
    if (!route.request().serviceWorker()) return route.continue();
    return route.fulfill({
      json: {
        items: [{ name: 'Test desk', category: 'Test', price: 100 }],
      },
    });
  });
  await page.goto('/offline/');
  // ... the same two assertions
});
```

The catalog request that reaches the network is made by the service worker, not by the page. Requests made by a
service worker are reported on the browser context, and only the worker-owned request is routable with
`context.route`. A `page.route` never sees it, so the real catalog arrives. The lesson's third test mocks exactly
this way: `context.route`, fulfilling when `route.request().serviceWorker()` is set (Lecture 25.1).

## Answers to the questions

1. The page's own catalog request is answered by the service worker; the network request is the worker's, and worker
   requests are reported on the context, not on the page (Lecture 25.1).
2. It is continued unchanged. The page's own request goes to the worker, and the worker's request is the one to mock;
   in the lesson the page loads the catalog only after the worker controls it, so the first catalog request is
   already worker-owned (Lecture 25.1).
3. No. Service worker testing is supported on Chromium-based browsers only (Lecture 25.1).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium (Desktop Chrome project), Orderly on port 4254 (in-memory database, seed
date 2026-01-15). The broken test was run three times; each run failed the same way.

Broken:

```text
    Error: expect(locator).toHaveCount(expected) failed

    Locator:  getByRole('table', { name: 'Catalog' }).getByRole('row')
    Expected: 2
    Received: 9
    Timeout:  5000ms

  1 failed
```

Fixed, `--repeat-each=3`:

```text
  3 passed (1.4s)
```
