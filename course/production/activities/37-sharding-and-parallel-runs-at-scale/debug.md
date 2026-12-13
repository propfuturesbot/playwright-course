# Debugging session 37: Green as one job, red as two shards

## The situation

Two customer tests were green for months while the suite ran as one job with one worker. After the team moved to a two-job shard matrix with `fullyParallel: true`, shard 2 is red on every run: the search cannot find Lena. The shared activities config also has `fullyParallel: true`, so you can reproduce both runs locally.

## Your task

Run the file the old way (one job, one worker), then run only shard 2, the way the second matrix job runs it. Read the failure, find out why the second test depends on the first, and change `broken.spec.ts` so that each test passes in whichever shard it lands. Do not look at `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
# the old single job
ORDERLY_PORT=4256 npx playwright test -c course/production/activities 37-sharding-and-parallel-runs-at-scale/debug/broken.spec.ts --workers=1
# the second matrix job
ORDERLY_PORT=4256 npx playwright test -c course/production/activities 37-sharding-and-parallel-runs-at-scale/debug/broken.spec.ts --shard=2/2
# see the split without running anything
ORDERLY_PORT=4256 npx playwright test -c course/production/activities 37-sharding-and-parallel-runs-at-scale/debug/broken.spec.ts --list --shard=1/2
```

Each command starts its own Orderly with a fresh in-memory database and stops it afterwards, as each matrix job does on its own runner.

## Broken test

```ts
import { test, expect } from '@playwright/test';

const admin = { email: 'admin@orderly.test', password: 'orderly123' };

test.beforeEach(async ({ page }) => {
  // Sign in without the form: the cookie lands in the browser.
  const response = await page.request.post('/api/auth/login', {
    data: admin,
  });
  expect(response.ok()).toBe(true);
});

test('add Lena as a customer', async ({ page }) => {
  const response = await page.request.post('/api/customers', {
    data: { name: 'Lena Novak', email: 'lena@example.test' },
  });
  expect(response.status()).toBe(201);
});

test('the search finds Lena', async ({ page }) => {
  await page.goto('/customers');
  await page
    .getByRole('searchbox', { name: 'Search customers' })
    .fill('Lena Novak');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Lena Novak' }),
  ).toBeVisible();
});
```

## Hints

1. Use `--list --shard=1/2` and `--list --shard=2/2`. Which test lands in which shard?
2. Where would "Lena Novak" come from when shard 2 runs on its own machine?
3. A test that needs data should make that data itself. Orderly's `POST /api/test/workspaces` gives a test a fresh, seeded workspace of its own.

## Questions

1. Why did the file pass with `--workers=1` and no shard?
2. Why does `fullyParallel: true` split this one file across both shards?
3. Would retries make shard 2 green? Why or why not?

## Solution

Each test creates what it needs, in its own workspace:

```ts
const lena = { name: 'Lena Novak', email: 'lena@example.test' };

test.beforeEach(async ({ page }) => {
  const created = await page.request.post('/api/test/workspaces');
  const { admin } = (await created.json()).users;
  const response = await page.request.post('/api/auth/login', {
    data: { email: admin.email, password: admin.password },
  });
  expect(response.ok()).toBe(true);
});

test('the search finds Lena', async ({ page }) => {
  await page.request.post('/api/customers', { data: lena });
  await page.goto('/customers');
  // ... the search and the assertion are unchanged
});
```

The second test relied on the first one having run before it, on the same Orderly. That held in one job with one worker, which runs the file top to bottom. Shards are slices of the suite, each run on its own machine (Lecture 37.1), and with `fullyParallel: true` shards are dealt single tests, not whole files (Lecture 37.2). So shard 1 got "add Lena" and shard 2 got "the search finds Lena", on a different machine with its own freshly started Orderly (Lecture 37.3: the config's `webServer` starts Orderly in every shard job). The fix makes every test independent: a fresh workspace per test, as the section's suite does in lecture 37.2, and its own customer. Because each test has its own workspace, the repeated runs do not collide on the same email either.

## Answers to the questions

1. One worker runs the tests of a file in order, in one process, against one Orderly, so "add Lena" always ran first and the search found her.
2. With `fullyParallel: true`, Playwright hands out single tests rather than whole files, to workers and to shards; the `--list` output shows one test per shard (Lecture 37.1, Lecture 37.2).
3. No. The retry runs in the same shard, on the same machine, where Lena was never created, so it fails again. The test depends on another test, not on timing.

## Verified runs

2026-12-13, macOS, Playwright 1.66.0, Orderly started by the shared config on port 4256 for every command. (During verification `--output` pointed to a private folder, because several sessions shared the activities `test-results` folder.)

`--list`: shard 1/2 lists `broken.spec.ts:13:1 › add Lena as a customer`, shard 2/2 lists `broken.spec.ts:20:1 › the search finds Lena`.

Broken, `--workers=1`, no shard: `2 passed (2.2s)`.

Broken, `--shard=2/2` (exit 1):

```text
Running 1 test using 1 worker, shard 2 of 2

    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('table', { name: 'Customers' }).getByRole('link', { name: 'Lena Novak' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

  1 failed
```

Fixed, `--shard=2/2`: `1 passed`. Fixed, `--repeat-each=3` (exit 0):

```text
Running 6 tests using 6 workers
  6 passed (2.4s)
```
