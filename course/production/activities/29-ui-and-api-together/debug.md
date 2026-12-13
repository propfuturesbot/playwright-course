# Debugging session 29: the GraphQL mock that answered everything

## The situation

The test should show Orderly's GraphQL directory (`/playground/graphql`) with an empty customer list that comes
from a mock, while the summary (who is signed in, and the directory stats) still comes from the real server. A
teammate wrote the mock, and now the page never shows "No customers found." and the run is red every time.

## Your task

Run the broken test, read the error and the error context (or the trace), find why the page does not show the empty
state, and change the route handler so that only the customer list is mocked. Do not change the three assertions.
Do not look at `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 29-ui-and-api-together/debug/broken.spec.ts
```

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Goal: an empty customer list from a mock, while the summary
// (Viewer and DirectoryStats) still comes from the real server.
test('empty customers, everything else real', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.viewer.email, password: users.viewer.password },
  });

  await page.route('**/api/graphql', (route) =>
    route.fulfill({
      json: { data: { customers: { total: 0, items: [] } } },
    }),
  );
  await page.goto('/playground/graphql');

  await expect(page.getByText('No customers found.')).toBeVisible();
  await expect(page.getByTestId('gql-stats')).toContainText('60 customers');
  await expect(page.getByTestId('gql-viewer')).toContainText('Casey Viewer');
});
```

## Hints

1. Open the error context file named in the output (or the trace's last snapshot). What is on the page instead of
   the directory?
2. The page sends three requests to the same address. Which of them does this route answer, and with what body?
3. Lecture 29.4 decides inside the handler. Where in the request is the operation's name, and what does a handler
   call to let a request go on to the server?

## Questions

1. Why can a URL pattern alone not separate the `Customers` operation from `Viewer` and `DirectoryStats`?
2. What is the difference between `route.fulfill()` and `route.fallback()`?
3. Why is it worth asserting on the parts of the page that were NOT mocked?

## Solution

Answer only the `Customers` operation and let every other operation go on:

```ts
  await page.route('**/api/graphql', (route) => {
    const { operationName } = route.request().postDataJSON();
    if (operationName === 'Customers') {
      return route.fulfill({
        json: { data: { customers: { total: 0, items: [] } } },
      });
    }
    return route.fallback();
  });
```

The broken handler answered all three operations with the customers body. The `Viewer` answer then had no `me`
field, the page threw "Cannot read properties of undefined (reading 'name')" and React showed its "Unexpected
Application Error!" screen, so no directory, no empty state. Lecture 29.4: one URL serves every operation, so the
handler reads `route.request().postDataJSON()` and decides by `operationName`; `route.fallback()` passes the other
operations on to the next matching handler or the network, so the stats ("60 customers") and the signed-in user
("Casey Viewer") stay real.

## Answers to the questions

1. All three operations are `POST /api/graphql`. The name is only in the request body, so the handler has to read
   the body (Lecture 29.4).
2. `route.fulfill()` answers the request from the test and the server never sees it. `route.fallback()` hands the
   request to the next matching route handler, or to the network when there is none (Lecture 29.4).
3. A mock that is too wide breaks the real parts of the page. The lecture's test checks the stats and the viewer,
   so a mock that swallows them fails at once instead of hiding the problem (Lecture 29.4).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly started by the shared config on port 4255 (in-memory database,
seed day 2026-01-15). The runs used `--output` with a private folder because other sessions share the activities
`test-results` folder.

Broken (`broken.spec.ts`), tail of the output:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByText('No customers found.')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    > 19 |   await expect(page.getByText('No customers found.')).toBeVisible();

  1 failed
```

The error context of that run shows the page: `heading "Unexpected Application Error!"` and
`heading "Cannot read properties of undefined (reading 'name')"`.

Fixed (`fixed.spec.ts --repeat-each=3`):

```text
  3 passed (1.5s)
```
