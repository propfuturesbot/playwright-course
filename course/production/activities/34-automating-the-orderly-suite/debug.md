# Debugging session 34: the hybrid test that asked the API as a stranger

## The situation

This hybrid test acts in one place and checks in the other: an admin deletes the customer Avery Ingram
(`cus_021`, who has no orders) in the UI, then the test confirms through the API that the customer is gone (404).
The UI step passes, but the API step fails every time, and not with the status anyone expected.

## Your task

Run the broken test and read which step failed and which status came back. Explain what that status means and why
the API call got it, then fix the API step so it asks as the signed-in admin. Do not add a second sign-in. Do not
look at `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 34-automating-the-orderly-suite/debug/broken.spec.ts
```

## Broken test

```ts
import { test, expect } from '@playwright/test';

test('a customer deleted in the UI is gone from the API', async ({
  page,
  request,
}) => {
  const made = await request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  await test.step('UI: delete Avery Ingram', async () => {
    await page.goto('/customers/cus_021');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Delete customer' }).click();
    await expect(page).toHaveURL('/customers');
  });

  await test.step('API: the customer is 404', async () => {
    const response = await request.get('/api/customers/cus_021');
    expect(response.status()).toBe(404);
  });
});
```

## Hints

1. The step "API: the customer is 404" received 401, not 200 and not 404. What does 401 say about who is asking?
2. The sign-in was sent with `page.request`. Where does the session cookie from that answer end up?
3. Lecture 34.7 says one sign-in serves both doors. Which request object shares the page's browser context?

## Questions

1. Why is the `request` fixture fine for `POST /api/test/workspaces` but not for `GET /api/customers/cus_021`?
2. What would the test have proved if the API step had used a request context signed in as a different user?
3. How do the two `test.step` titles help when you read this failure in the report or the trace?

## Solution

Ask the API through the page's own request context:

```ts
  await test.step('API: the customer is 404', async () => {
    // page.request shares the page's session cookie.
    const response = await page.request.get('/api/customers/cus_021');
    expect(response.status()).toBe(404);
  });
```

`signIn` was done with `page.request`, so the `orderly_session` cookie sits in the page's browser context. The
`request` fixture is a separate request context without that cookie, so Orderly answered 401 to an anonymous
caller. `page.request` shares cookies with the browser context (it sends `Cookie` and applies `Set-Cookie`), so one
sign-in serves the browser and the API checks alike (Lecture 34.7, and the same idea in Lecture 29.2).

## Answers to the questions

1. `POST /api/test/workspaces` needs no auth (it is the sign-up for tests), so any request context can call it.
   `GET /api/customers/:id` needs a signed-in user, and only the page's context holds the cookie (Lectures 33.9,
   34.7).
2. It would test that other user's view, not the admin's. Checking through the same session as the UI action
   keeps both doors on the same user and workspace (Lecture 34.7).
3. `test.step` labels which door each step uses, so the report and the trace show "API: the customer is 404"
   as the failed step and the UI step as passed: the bug is on the API side of the test (Lecture 34.7).

## Verified runs

2026-12-13, Playwright 1.66.0, chromium, Orderly started by the shared config on port 4255 (in-memory database,
seed day 2026-01-15). The runs used `--output` with a private folder because other sessions share the activities
`test-results` folder.

Broken (`broken.spec.ts`), tail of the output:

```text
  1) …/broken.spec.ts:3:1 › a customer deleted in the UI is gone from the API › API: the customer is 404

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 404
    Received: 401

    > 22 |     expect(response.status()).toBe(404);

  1 failed
```

Fixed (`fixed.spec.ts --repeat-each=3`):

```text
  3 passed (1.5s)
```
