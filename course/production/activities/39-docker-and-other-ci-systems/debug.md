# Debugging session 39: The smoke test that never left the laptop

## The situation

The `@smoke` test is meant to run against whatever address the run is given: a local Orderly, or a preview deployment whose address arrives as `PLAYWRIGHT_TEST_BASE_URL` and becomes `baseURL` (lecture 39.4). It was written on a laptop where Orderly runs on port 4100, and it passes there. Pointed at any other address, the sign-in fails.

## Your task

The shared config's `baseURL` is `http://localhost:4256`, so in this session port 4256 plays the role of the preview deployment. Run the smoke set, read the failure, and fix `broken.spec.ts` so every request goes to the address under test. Do not look at `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4256 npx playwright test -c course/production/activities 39-docker-and-other-ci-systems/debug/broken.spec.ts --grep @smoke
```

## Broken test

```ts
import { test, expect } from '@playwright/test';

// The smoke set that runs against a preview deployment. The config's
// baseURL is the address under test (PLAYWRIGHT_TEST_BASE_URL there).
test('a user can sign in and see the dashboard', {
  tag: '@smoke',
}, async ({ page, request }) => {
  // A fresh workspace, so the test is safe on a shared deployment.
  const created = await request.post(
    'http://localhost:4100/api/test/workspaces',
  );
  const { users } = await created.json();
  const login = await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });
  expect(login.status()).toBe(200);
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
```

## Hints

1. Which requests in the test go to `baseURL`, and which one does not?
2. A user created on one Orderly does not exist on another Orderly. What status does a sign-in with unknown credentials get?
3. Look at how `preview-smoke.spec.ts` in lecture 39.4 writes its paths.

## Questions

1. The error depends on the machine. On this one it was `Expected: 200, Received: 401`. What would it be on a CI runner where nothing listens on port 4100?
2. Why does the test pass on the author's laptop?
3. Why does the smoke test create its own workspace at all, instead of signing in as the demo admin?

## Solution

```ts
  const created = await request.post(
    '/api/test/workspaces', // relative: follows baseURL
  );
```

The workspace request used an absolute address, `http://localhost:4100`, so it went to whatever ran on port 4100 and ignored `baseURL`. The sign-in that follows used a relative path, so it went to the address under test, which has never heard of that user and answers 401. In a deployment-triggered run the address under test comes from `github.event.deployment_status.target_url`, is passed in as `PLAYWRIGHT_TEST_BASE_URL`, and the config uses it as `baseURL` (Lecture 39.4). That only works if the tests use relative paths, as the lecture's `preview-smoke.spec.ts` does. With the path relative, every request goes to the same Orderly.

## Answers to the questions

1. The workspace request itself would fail with a refused connection, before the sign-in. A scratch copy pointed at an unused port printed `AggregateError: apiRequestContext.post: connect ECONNREFUSED ::1:4199` (2026-12-13); on a runner it would name port 4100. Either way the cause is the same: a request that ignores `baseURL`.
2. On the laptop, `baseURL` and the hard-coded address are the same Orderly on port 4100, so the workspace and the sign-in hit the same server.
3. A preview can be shared by everyone. Each smoke test makes its own workspace so it is safe on a shared deployment and does not touch other people's data (Lecture 39.4).

## Verified runs

2026-12-13, macOS, Playwright 1.66.0, Orderly started by the shared config on port 4256. Another Orderly happened to be running on port 4100 on this machine, so the workspace was created there and the sign-in on 4256 got 401. (During verification `--output` pointed to a private folder, because several sessions shared the activities `test-results` folder.)

Broken (exit 1):

```text
Running 1 test using 1 worker

  ✘  1 course/production/activities/39-docker-and-other-ci-systems/debug/broken.spec.ts:5:1 › a user can sign in and see the dashboard @smoke (146ms)

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 200
    Received: 401

    > 16 |   expect(login.status()).toBe(200);

  1 failed
```

Fixed, `--grep @smoke --repeat-each=3` (exit 0):

```text
Running 3 tests using 3 workers
  3 passed (1.4s)
```
