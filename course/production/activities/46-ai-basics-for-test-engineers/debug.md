# Debugging session 46: The agent's test that waits three seconds

## The situation

The team's coding agent wrote a test for Orderly's dashboard: "the sales report finishes loading". It sleeps three seconds, reads the report status once and checks the "Sales by category" table. It fails every time with "Running", and the agent's proposed fix is to sleep longer. You are the reviewer.

## Your task

Run the test, read the error, and fix the test the way a reviewer would, not the way the agent suggested.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 46-ai-basics-for-test-engineers/debug/broken.spec.ts
```

Read the error, find the bug, fix it in a copy of `broken.spec.ts`, and run it again until it passes. Do not look at `fixed.spec.ts`.

## Broken test

```ts
import { test, expect, type Page } from '@playwright/test';

// Copied from the lesson helpers: a fresh workspace, signed in.
async function signInFresh(page: Page) {
  const res = await page.request.post('/api/test/workspaces');
  const { users } = await res.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });
}

// Written by the coding agent: "the sales report is ready".
test('the sales report finishes loading', async ({ page }) => {
  await signInFresh(page);
  await page.goto('/dashboard');
  await new Promise((done) => setTimeout(done, 3000));

  const status = await page.getByTestId('report-status').textContent();
  expect(status).toBe('Report status: Ready');
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});
```

## Hints

1. What is the status when the test reads it, and how long after `goto`? Is the app wrong, or is the test reading too early?
2. `textContent()` reads the text once. Which assertions keep retrying until the text matches or the timeout runs out?
3. The report job says Running for about four seconds. Is there a number of seconds you could sleep that is always right?

## Questions

1. Why is "sleep five seconds instead" the wrong fix, even if it makes the test pass?
2. Would ESLint with the repo's config have flagged the sleep? Why or why not?
3. Why does checking that the table is visible not prove the report is ready?

## Solution

Delete the sleep and the one-time read. Wait for the app's own signal with a retrying assertion, then check the table:

```ts
await page.goto('/dashboard');

await expect(page.getByTestId('report-status')).toHaveText(
  'Report status: Ready',
  { timeout: 10_000 },
);
```

Why: the report job says Running for about four seconds after a session's first call, and the dashboard polls it once a second (Lecture 46.3). A three-second sleep followed by one `textContent()` read sees "Running". A longer sleep would only be a better guess: a fixed wait is against the course's rules, and the reviewed test in Lecture 46.3 waits for `report-status` to read "Report status: Ready" instead. This is the risk the section names: AI output that looks right and is wrong by your rules, and only a reviewer catches it.

## Answers to the questions

1. Because it is still a fixed wait: slow on a fast day, flaky on a slow one, and against the team's "No sleeps" rule. The reviewed test waits for the app's own signal (Lecture 46.3).
2. No. The rule `no-wait-for-timeout` in `eslint-plugin-playwright`'s recommended config catches `page.waitForTimeout` by name and does not see a hand-made `setTimeout` sleep; Lecture 46.3 lints such a draft and gets 0 errors, 0 warnings.
3. Because the table shows before the job is ready: in the lecture's probe it appeared 3323 ms after `goto` while the status still read Running (Lecture 46.3).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, Orderly started by the shared config with an in-memory database, `ORDERLY_PORT=4257`). Real output, trimmed to the lines that matter.

`broken.spec.ts`:

```text
  ✘  1 course/production/activities/46-ai-basics-for-test-engineers/debug/broken.spec.ts:13:1 › the sales report finishes loading (3.2s)

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "Report status: Ready"
    Received: "Report status: Running"

      17 |
      18 |   const status = await page.getByTestId('report-status').textContent();
    > 19 |   expect(status).toBe('Report status: Ready');
  ...
  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  ✓  2 course/production/activities/46-ai-basics-for-test-engineers/debug/fixed.spec.ts:13:1 › the sales report finishes loading (4.5s)
  3 passed (5.8s)
```
