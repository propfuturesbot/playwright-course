# Debugging session 42: The flaky test that never shows up in the history

## The situation

The team keeps its own test history the way Lecture 42.1 does: each night's run writes a JSON report, and a small script groups the results by test title. A teammate put the night number into one test title "so the report says which night". Night 2 failed on purpose (Orderly's fault switch), yet the history shows no test that failed even once in three nights, and it suddenly has four lines for a two-test suite.

## Your task

Run the history test. It starts the nightly suite three times as three "nights" (child runs of `debug/nightly.config.ts`) and expects one history line per test. Find out why it gets more lines than there are tests, and fix the suite so the history can see the flaky test.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 42-datadog-test-optimization/debug/broken.spec.ts
```

Read the error, find the bug, fix it in a copy of the files, and run again until it passes. Do not look at `fixed.spec.ts` or `fixed-nightly.ts`.

## Broken test

```ts
import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// A do-it-yourself test history: three nights of the nightly
// suite, one JSON report each, results grouped by test title.
const config = path.join(__dirname, 'nightly.config.ts');

test('three nights, one history line per test', async ({
  baseURL,
}, testInfo) => {
  test.setTimeout(90_000);
  const history = new Map<string, string[]>();
  for (let night = 1; night <= 3; night++) {
    const file = testInfo.outputPath(`night-${night}.json`);
    spawnSync('npx', ['playwright', 'test', '-c', config], {
      env: {
        ...process.env,
        SUITE: 'broken-nightly.ts',
        NIGHT: String(night),
        BASE_URL: baseURL,
        OUT_DIR: testInfo.outputPath(`night-${night}`),
        PLAYWRIGHT_JSON_OUTPUT_NAME: file,
      },
    });
    const report = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const spec of report.suites[0].specs) {
      const runs = history.get(spec.title) ?? [];
      history.set(spec.title, [...runs, spec.ok ? 'pass' : 'FAIL']);
    }
  }
  console.log(history);
  // Two tests in the suite: the history must have two lines.
  expect([...history.keys()]).toHaveLength(2);
});
```

The suite it runs each night (the history test points `SUITE` at this file):

```ts
// debug/broken-nightly.ts
import { test, expect } from '@playwright/test';

// The nightly suite. NIGHT says which night this run is.
const night = Number(process.env.NIGHT);

test('the health check answers', async ({ request }) => {
  expect((await request.get('/api/health')).ok()).toBe(true);
});

// The night in the title, "so the report says which night".
test(`the order list answers on night ${night}`, async ({
  request,
}) => {
  await request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  // Night 2 fails on purpose: Orderly's fault switch answers 503.
  const headers: Record<string, string> =
    night === 2 ? { 'x-orderly-fail': '503' } : {};
  const orders = await request.get('/api/orders', { headers });
  expect(orders.status()).toBe(200);
});
```

The child config (no bug here):

```ts
// debug/nightly.config.ts
import { defineConfig } from '@playwright/test';

// Child runs only: one "night" of a nightly suite, written as a
// JSON report. The history test starts it once per night.
export default defineConfig({
  testDir: '.',
  testMatch: process.env.SUITE,
  reporter: 'json',
  outputDir: process.env.OUT_DIR,
  use: { baseURL: process.env.BASE_URL },
});
```

## Hints

1. Read the `Received array` in the error. How many different titles does a two-test suite produce over three nights?
2. The history groups results by `spec.title`. Where does each title come from, and what changes from one night to the next?
3. The broken spec is fine; the bug is in `broken-nightly.ts`. The night number still has to reach the report somehow.

## Questions

1. Why does a title that changes every run break a test history, whether it is your own JSON script or Datadog?
2. With the broken suite, what would Datadog's Early Flake Detection do with the order list test every night?
3. Where can run-specific details like the night number go instead of the title?

## Solution

The bug is in `broken-nightly.ts`: the order list test's title contains `${night}`, so it is a different test every night. Give it a stable title and move the night into an annotation (`fixed-nightly.ts`, used by `fixed.spec.ts`):

```ts
// A stable title; the night travels as an annotation.
test('the order list answers', async ({ request }) => {
  test.info().annotations.push({
    type: 'night',
    description: String(night),
  });
```

`fixed.spec.ts` then also checks the history the team wanted: `the order list answers` => `pass, FAIL, pass`.

Why: test observability is results stored across runs and grouped per test (Lecture 42.1). A history can only group results of the same test if the test keeps its name. With the night in the title, each night is a new test with one result, so the failure on night 2 is never seen as a flaky test. In Datadog the same mistake makes the test "new" on every run, and new tests are what Early Flake Detection retries (Lecture 42.3).

## Answers to the questions

1. The history is keyed by the test's identity, which is its title. A new title every run means a new test every run, each with a single result, so no test ever shows a failure rate across runs (Lecture 42.1).
2. It would treat the test as new every night and retry it (up to 10 times), because Early Flake Detection works on new tests; Lecture 42.3 runs 42.2 first precisely so that the old tests are known and only the toast test is new.
3. In an annotation, as `fixed-nightly.ts` does with `test.info().annotations.push({ type: 'night', description })`. The HTML report shows annotations on each test (Lecture 45.1). The title stays the same every night.

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, Orderly started by the shared config with an in-memory database, `ORDERLY_PORT=4257`). Real output, trimmed to the lines that matter.

`broken.spec.ts`:

```text
  ✘  1 course/production/activities/42-datadog-test-optimization/debug/broken.spec.ts:10:1 › three nights, one history line per test (1.9s)

    Error: expect(received).toHaveLength(expected)

    Expected length: 2
    Received length: 4
    Received array:  ["the health check answers", "the order list answers on night 1", "the order list answers on night 2", "the order list answers on night 3"]

      33 |   console.log(history);
      34 |   // Two tests in the suite: the history must have two lines.
  ...
  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  ✓  1 course/production/activities/42-datadog-test-optimization/debug/fixed.spec.ts:10:1 › three nights, one history line per test (2.1s)
  3 passed (3.2s)
```
