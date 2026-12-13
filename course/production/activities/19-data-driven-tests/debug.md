# Debugging session 19: Three tiers, one email

## The situation

A `forEach` loop creates one test per customer tier, and a small builder makes the customer data. Each test signs in to the demo workspace and creates a customer through the API. Only one of the three tests passes; the others get HTTP 409.

## Your task

Find out why the test fails, fix `debug/broken.spec.ts` with the smallest change, and explain the cause in one or two
sentences. Run it from the repository root (the shared config starts Orderly for you):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 19-data-driven-tests/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// A small test data builder: valid defaults, override what matters.
function buildCustomer(overrides: { tier?: string } = {}) {
  const id = 'fixed';
  return {
    name: `Customer ${id}`,
    email: `customer.${id}@example.test`,
    ...overrides,
  };
}

const tiers = ['standard', 'gold', 'platinum'];

tiers.forEach((tier) => {
  test(`create a ${tier} customer`, async ({ request }) => {
    await request.post('/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    const response = await request.post('/api/customers', {
      data: buildCustomer({ tier }),
    });
    expect(response.status()).toBe(201);
    expect((await response.json()).tier).toBe(tier);
  });
});
```

## Hints

1. Which two of Orderly's fields must a new customer have, and which of them must be unique in a workspace?
2. Print `buildCustomer({ tier })` in each test. How do the three emails differ?
3. Lecture 19.4 shows the same failure with `--repeat-each=2`.

## Questions

1. Why does exactly one test pass, and why can it be a different tier on different runs?
2. Why does the fix use `test.info().testId` and the time, and not just the tier name?
3. The loop gives each test a unique title. Why is a unique title not enough to make the data unique?

## Solution

```ts
function buildCustomer(overrides: { tier?: string } = {}) {
  // Unique per test and per run: testId plus the time.
  const id = `${test.info().testId}-${Date.now().toString(36)}`;
```

The builder used a fixed id, so all three tests created a customer with the same email in the same workspace. Orderly answers 409 for a duplicate email in a workspace. A builder must make every customer unique: `testInfo.testId` separates tests, and the time separates two runs started at the same time against the same server (Lecture 19.4). The `forEach` and the unique test titles were already right (Lecture 19.1).

## Answers to the questions

1. The first request to reach Orderly creates the customer; every later one with the same email gets 409. The tests run in parallel workers, so which tier is first changes between runs (Lecture 19.4).
2. The tier name would collide again as soon as the same test runs twice, for example with `--repeat-each` or in two runs at once. `testId` is unique per test, and the time keeps two simultaneous runs apart (Lecture 19.4).
3. The title only names the test in the report (Lecture 19.1). The data is whatever the builder returns, and it returned the same email for every row.

## Verified runs

2026-12-13, Playwright 1.66.0, Chromium, `ORDERLY_PORT=4253` (paths shortened). `broken.spec.ts`:

```text
Running 3 tests using 3 workers
  ✓  2 19-data-driven-tests/debug/broken.spec.ts:16:3 › create a platinum customer (51ms)
  ✘  1 19-data-driven-tests/debug/broken.spec.ts:16:3 › create a gold customer (59ms)
  ✘  3 19-data-driven-tests/debug/broken.spec.ts:16:3 › create a standard customer (60ms)
  1) 19-data-driven-tests/debug/broken.spec.ts:16:3 › create a standard customer 
    Error: expect(received).toBe(expected) // Object.is equality
    Expected: 201
    Received: 409
      21 |       data: buildCustomer({ tier }),
      22 |     });
    > 23 |     expect(response.status()).toBe(201);
         |                               ^
    ...
      26 | });
        at 19-data-driven-tests/debug/broken.spec.ts:23:31
  2 failed
    19-data-driven-tests/debug/broken.spec.ts:16:3 › create a standard customer 
    19-data-driven-tests/debug/broken.spec.ts:16:3 › create a gold customer 
  1 passed (1.2s)
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
Running 9 tests using 9 workers
  ✓  9 19-data-driven-tests/debug/fixed.spec.ts:17:3 › create a platinum customer (89ms)
  9 passed (1.2s)
```
