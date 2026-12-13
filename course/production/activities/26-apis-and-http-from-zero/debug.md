# Debugging session 26: 401 where 403 was expected

## The situation

The test should prove a permission rule: a viewer is signed in but may not create a customer, so Orderly must answer
403 Forbidden. The test creates a fresh workspace, sends the viewer's ready token and expects 403. It gets 401 on
every run, and a teammate has already filed a bug against the server.

## Your task

Decide whether the server or the test is wrong, and fix it. Run against a local Orderly:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4254 npx playwright test -c course/production/activities 26-apis-and-http-from-zero/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Rule to prove: a viewer is signed in but may not create.
test('a viewer may not create a customer', async ({ request }) => {
  // A fresh workspace; each user comes with a ready token.
  const workspace = await request.post('/api/test/workspaces');
  const { users } = await workspace.json();

  const response = await request.post('/api/customers', {
    headers: { Authorization: users.viewer.token },
    data: { name: 'Robin Vale', email: 'robin@example.test' },
  });

  expect(response.status()).toBe(403);
});
```

## Hints

1. What is the difference between 401 and 403? Which question did the server answer: "who are you?" or "are you
   allowed?"
2. If the server answers 401, it did not recognise the caller. Look at exactly what the `Authorization` header
   carries.
3. Compare the header with the curl example and the scheme name in Orderly's OpenAPI document.

## Questions

1. Is the bug in the server or in the test? What evidence decides it?
2. Why is a valid token not enough to create a customer?
3. Which status would you expect if the admin's token were sent the right way, and which header would tell you
   where the new customer lives?

## Solution

```diff
-    headers: { Authorization: users.viewer.token },
+    headers: { Authorization: `Bearer ${users.viewer.token}` },
```

The token travels in the `Authorization` header after the scheme name: `Authorization: Bearer <token>`. Without
the `Bearer` prefix Orderly does not recognise the caller and answers 401 ("who are you?") before it ever checks the
role. With the right header the server knows the caller is a viewer and refuses the create with 403 ("you may
not") (Lectures 26.2, 26.3). The bug report against the server was wrong: the test never got as far as the
permission check.

## Answers to the questions

1. The test. 401 means the server could not identify the caller; with the scheme fixed, the same server answers
   403, the expected status (Lectures 26.2, 26.3).
2. Who you are is not what you may do. The viewer role can only read, so a create is forbidden even with a valid
   token (Lecture 26.3; roles in app/README.md).
3. 201 Created, with a `location` header such as `/api/customers/cus_061` (Lecture 26.2).

## Verified runs

2026-12-13, Playwright 1.66.0, Orderly on port 4254 (in-memory database, seed date 2026-01-15).

Broken:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 403
    Received: 401

  1 failed
```

Fixed, `--repeat-each=3`:

```text
  3 passed (1.2s)
```
