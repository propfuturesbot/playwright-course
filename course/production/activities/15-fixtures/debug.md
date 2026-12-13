# Debugging session 15: The shop that was not fresh

## The situation

The fixture `shop` is supposed to give every test a fresh, seeded Orderly workspace. The first test adds a customer; the second checks that a fresh shop has the 60 seed customers. The second test fails every time with 61.

## Your task

Find out why the test fails, fix `debug/broken.spec.ts` with the smallest change, and explain the cause in one or two
sentences. Run it from the repository root (the shared config starts Orderly for you):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 15-fixtures/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test as base, expect } from '@playwright/test';

type Shop = { headers: Record<string, string> };
// "A fresh, seeded Orderly workspace for every test."
const test = base.extend<object, { shop: Shop }>({
  shop: [async ({ playwright }, use, workerInfo) => {
    const api = await playwright.request.newContext({
      baseURL: workerInfo.project.use.baseURL,
    });
    const { users } = await (await api.post('/api/test/workspaces')).json();
    const headers = { Authorization: `Bearer ${users.admin.token}` };
    await use({ headers });
    await api.delete('/api/test/workspace', { headers });
    await api.dispose();
  }, { scope: 'worker' }],
});

test.describe.configure({ mode: 'default' }); // in order, one worker

test('add a customer', async ({ shop, request }) => {
  const response = await request.post('/api/customers', {
    headers: shop.headers,
    data: { name: 'Noa Quill', email: 'noa.quill@example.test' },
  });
  expect(response.status()).toBe(201);
});

test('a fresh shop has the 60 seed customers', async ({ shop, request }) => {
  const response = await request.get('/api/customers', { headers: shop.headers });
  expect((await response.json()).total).toBe(60);
});
```

## Hints

1. Read the second test's error: 61 is the seed plus one. Which test created the extra customer?
2. How long does `shop` live? Look at the generic arguments of `base.extend` and at the object after the fixture function.
3. Section 15 has a lecture on fixtures that are made once per worker and shared by that worker's tests.

## Questions

1. Why does the second test see the first test's customer, even though Playwright gives every test a fresh browser context?
2. When is worker scope the right choice for a workspace fixture, and when is it wrong?
3. The worker fixture uses `workerInfo.project.use.baseURL` instead of asking for `request`. Why can it not simply ask for `request` or `page`?

## Solution

```diff
-const test = base.extend<object, { shop: Shop }>({
-  shop: [async ({ playwright }, use, workerInfo) => {
+const test = base.extend<{ shop: Shop }>({
+  shop: async ({ playwright }, use, testInfo) => {
     const api = await playwright.request.newContext({
-      baseURL: workerInfo.project.use.baseURL,
+      baseURL: testInfo.project.use.baseURL,
     });
     ...
-  }, { scope: 'worker' }],
+  },
```

The fixture was declared with `{ scope: 'worker' }` (types in the second generic of `base.extend`), so it was set up once per worker and shared by every test that worker ran (Lecture 15.5). `mode: 'default'` keeps both tests in one worker, in order, so the second test always got the workspace the first test had changed. A test-scoped fixture is set up before each test that asks for it and torn down after it (Lectures 15.3, 15.4), so every test gets its own fresh workspace with exactly 60 customers. Keep worker scope for expensive things that tests only read, like an account (Lecture 15.10).

## Answers to the questions

1. Browser contexts isolate cookies and storage in the browser, but the data lives on the Orderly server. Both tests used the same worker-scoped workspace, so the customer created by the first test was still there (Lectures 15.5, 15.10).
2. Worker scope fits something expensive that is made once per worker and that tests do not change, or only change in ways other tests do not care about, for example an account (Lecture 15.10). It is wrong when a test changes data another test checks, as here; then use test scope (Lecture 15.3).
3. A worker fixture cannot depend on a test fixture such as `page` or `request`; the runner refuses with "worker fixture ... cannot depend on a test fixture". So it builds its own API context from the worker-scoped `playwright` fixture (Lecture 15.5).

## Verified runs

2026-12-13, Playwright 1.66.0, Chromium, `ORDERLY_PORT=4253` (paths shortened). `broken.spec.ts`:

```text
Running 2 tests using 1 worker
  ✓  1 15-fixtures/debug/broken.spec.ts:20:1 › add a customer (8ms)
  ✘  2 15-fixtures/debug/broken.spec.ts:28:1 › a fresh shop has the 60 seed customers (11ms)
  1) 15-fixtures/debug/broken.spec.ts:28:1 › a fresh shop has the 60 seed customers 
    Error: expect(received).toBe(expected) // Object.is equality
    Expected: 60
    Received: 61
      28 | test('a fresh shop has the 60 seed customers', async ({ shop, request }) => {
      29 |   const response = await request.get('/api/customers', { headers: shop.headers });
    > 30 |   expect((await response.json()).total).toBe(60);
         |                                         ^
      31 | });
      32 |
        at 15-fixtures/debug/broken.spec.ts:30:41
  1 failed
    15-fixtures/debug/broken.spec.ts:28:1 › a fresh shop has the 60 seed customers 
  1 passed (1.2s)
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
Running 6 tests using 3 workers
  ✓  6 15-fixtures/debug/fixed.spec.ts:29:1 › a fresh shop has the 60 seed customers (39ms)
  6 passed (1.3s)
```
