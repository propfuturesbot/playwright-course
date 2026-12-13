# Debugging session 51: The agent that guessed the contract

## The situation

An agent was asked to "write API tests for GET /api/customers paging" without being pointed at the OpenAPI
document. It wrote the test below and reported it "ready". The test fails on every run against a healthy
Orderly; the agent's pull request is waiting for your review.

## Your task

Find out whether the API or the test is wrong, using Orderly's own contract, then fix the test. Run it:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 51-ai-writes-framework-and-test-code-under-guardrails/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Written by an agent from the prompt "write API tests for
// GET /api/customers paging". It never opened /api/openapi.json.
test('page 2 of the customers list, 20 per page', async ({
  request,
}) => {
  const res = await request.post('/api/test/workspaces');
  const { token } = (await res.json()).users.manager;
  const headers = { Authorization: `Bearer ${token}` };

  const response = await request.get('/api/customers', {
    headers,
    params: { page: 2, pageSize: 20 },
  });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.items).toHaveLength(20);
  expect(body.total).toBe(60);
});
```

## Hints

1. A 422 is a validation error, not a crash. Which of the two parameters could the server refuse?
2. Open the contract while Orderly runs: `http://localhost:<your port>/api/openapi.json`, path `/api/customers`,
   `get`, `parameters`. What values does `pageSize` allow?
3. A fresh workspace has 60 customers. With an allowed page size, how many items does page 2 hold?

## Questions

1. Is this an app bug or a test bug? What in the contract settles it?
2. What should the original prompt have said so the agent would not guess?
3. The value 20 is still worth a test. Which test, and what would it check?

## Solution

The contract allows `pageSize` 10, 25 or 50 only, so 20 is refused with 422. Use an allowed size and check the
paging fields too:

```ts
  const response = await request.get('/api/customers', {
    headers,
    params: { page: 2, pageSize: 25 },
  });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body).toMatchObject({ page: 2, pageSize: 25, total: 60 });
  expect(body.items).toHaveLength(25);
```

The 51.3 prompt points the agent at `/api/openapi.json` and says to "use only paths, parameters and status codes it
lists"; there, `pageSize` is an enum of 10, 25 and 50, and the server answers a page size outside it with 422 and
the field message "Page size must be 10, 25 or 50." (Lecture 51.3). This agent had no contract in its prompt and
picked a round number. The review step exists for this: the agent's PR meets the same CI, and the person reviewing
asks whether each test checks what the contract says (Lecture 51.4).

## Answers to the questions

1. A test bug. In `/api/openapi.json`, `GET /api/customers` lists `pageSize` with enum 10, 25, 50 and a 422
   response; the server keeps its contract (Lecture 51.3).
2. Name the contract and forbid guessing, as 51.3's prompt does: the contract URL, "use only paths, parameters and
   status codes it lists", reuse the existing client and fixture, one test per listed error status, and "a test
   that only checks status 200 is not done" (Lecture 51.3).
3. A negative test: `pageSize: 20` (or 7, as in the lesson) must answer 422 with `error.code`
   `validation_error` and `fields.pageSize` "Page size must be 10, 25 or 50." (Lecture 51.3).

## Verified runs

Run on 2026-12-13, Playwright 1.66.0, chromium, local Orderly (in-memory database, seed 2026-01-15) on port 4258.

`broken.spec.ts`, tail of the error:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 200
    Received: 422

      15 |   });
      16 |
    > 17 |   expect(response.status()).toBe(200);
         |                             ^

  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.2s)
```
