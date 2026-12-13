# Debugging session 35: the missing await that the type-check would have caught

## The situation

The test creates the customer "Robin Vale" through the API with a small helper, then opens the customer's page and
expects the heading "Robin Vale". It fails every time: the page says the customer was not found. The API call works
when you try it by hand, and the customer really is created.

## Your task

Run the broken test and look at what page the browser opened (error context or trace). Then run the type-check
below, which is the guardrail of lecture 35.1, and use its message to find and fix the bug. Do not look at
`fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 35-guardrails/debug/broken.spec.ts
```

The activities folder is not in the repository's `tsconfig.json`, so type-check the file on its own with the same
options:

```sh
npx tsc --noEmit --ignoreConfig --strict --target ES2022 --module preserve --moduleResolution bundler \
  --skipLibCheck --types node course/production/activities/35-guardrails/debug/broken.spec.ts
```

## Broken test

```ts
import { test, expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

async function createCustomer(api: APIRequestContext, name: string) {
  const email = `customer.${Date.now()}@example.test`;
  const response = await api.post('/api/customers', {
    data: { name, email },
  });
  return (await response.json()) as { id: string; name: string };
}

test('a customer made by API opens on its page', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  const customer = createCustomer(page.request, 'Robin Vale');
  await page.goto(`/customers/${customer.id}`);
  await expect(
    page.getByRole('heading', { name: 'Robin Vale' }),
  ).toBeVisible();
});
```

## Hints

1. The error context shows the page "Customer failed to load: Customer not found." Which address did
   `page.goto` open? What is `customer.id` at that moment?
2. `createCustomer` is `async`. What does calling it give you back when nothing waits for it?
3. Playwright ran this file without complaint. Which separate step from lecture 35.1 checks the types, and what
   does it say about line 20?

## Questions

1. Why did `npx playwright test` run a file that has a type error?
2. Would `@typescript-eslint/no-floating-promises` have reported this line? Why or why not?
3. Where in the guardrails of this section would this mistake be stopped before it reached the main branch?

## Solution

Wait for the helper before using its result:

```ts
  const customer = await createCustomer(page.request, 'Robin Vale');
  await page.goto(`/customers/${customer.id}`);
```

Without `await`, `customer` is a `Promise`, so `customer.id` is `undefined` and the test opened
`/customers/undefined`, where Orderly shows "Customer not found." Playwright transforms TypeScript but does not
type-check it, so the run went ahead (Lecture 35.1). `tsc --noEmit` stops it at once:
`error TS2339: Property 'id' does not exist on type 'Promise<{ id: string; name: string; }>'.`

## Answers to the questions

1. Playwright transforms TypeScript but does not type-check it. The docs recommend running
   `npx tsc -p tsconfig.json --noEmit` as its own step (Lecture 35.1).
2. Do not count on it. The rule is about promises that nobody handles, such as the bare `fill(...)` call it caught
   in lecture 35.1; here the promise is stored in `customer`. This session did not lint the file (the activities
   folder is outside the repository's lint and tsconfig). The check that names this mistake for certain is the
   type-check (Lecture 35.1).
3. In the pre-commit hook, which runs the type-check first, and again in the pull-request gate, which runs the
   type-check before the lint and the smoke tests (Lecture 35.3).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly started by the shared config on port 4255 (in-memory database,
seed day 2026-01-15). The runs used `--output` with a private folder because other sessions share the activities
`test-results` folder.

Broken (`broken.spec.ts`), tail of the output:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('heading', { name: 'Robin Vale' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    > 23 |   ).toBeVisible();

  1 failed
```

The error context shows `heading "Customer" [level=1]` and the alert
`"Customer failed to load: Customer not found."`.

The type-check command above on the broken file (exit 2); on `fixed.spec.ts` it prints nothing:

```text
course/production/activities/35-guardrails/debug/broken.spec.ts(20,42): error TS2339: Property 'id' does not exist on type 'Promise<{ id: string; name: string; }>'.
```

Fixed (`fixed.spec.ts --repeat-each=3`):

```text
  3 passed (1.4s)
```
