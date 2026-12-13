# Debugging session 48: The saved login that never got loaded

## The situation

An agent used playwright-cli to check that a saved admin login survives a restart: sign in, `state-save`, `close`, open again, `state-load`. It then turned the session into this test. The test lands on the sign-in page instead of the dashboard, every time, and the agent suspects Orderly's session cookies.

## Your task

Run the test, read where the page ended up, and fix the test so it does what the agent's CLI session did.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 48-playwright-cli-and-skills/debug/broken.spec.ts
```

Read the error, find the bug, fix it in a copy of `broken.spec.ts`, and run it again until it passes. Do not look at `fixed.spec.ts`.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// The agent's CLI session, turned into a test by the agent:
// sign in, state-save, close, open again, state-load.
test('a saved admin session survives a restart', async ({ browser }) => {
  const first = await browser.newContext();
  const page = await first.newPage();
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  const state = await first.storageState();
  await first.close();

  const restored = await browser.newContext();
  const again = await restored.newPage();
  await again.goto('/dashboard');
  await expect(again).toHaveURL(/\/dashboard$/);
  await expect(
    again.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
  await restored.close();
});
```

## Hints

1. Read the received URL. What does `/login?next=%2Fdashboard` tell you about the second context?
2. Count the steps of the CLI session in the comment and find each one in the code. Which one is missing?
3. A linter would warn about one variable in this test. Which one, and why is that a clue?

## Questions

1. Why is the second context signed out, even though the first one signed in?
2. Which CLI command corresponds to the missing line, and which Playwright code does it run?
3. Two named CLI sessions, `-s=admin` and `-s=viewer`, run at once. Do they share a login? How does the lesson test show it?

## Solution

`state` is saved and never used. Pass it to the new context, which is what `state-load` does:

```ts
// The state-load step: the saved state goes into the context.
const restored = await browser.newContext({ storageState: state });
```

Why: each browser context has its own cookies, and a fresh context is signed out, so Orderly sends it to `/login?next=...` (Lecture 48.3). The CLI's profile is in memory by default, so after `close` the session is logged out until `state-load` restores the state saved with `state-save` (Lecture 48.3). The agent kept the save and dropped the load. The run itself was the evidence: the URL says signed out, so the app was right and the test was wrong, the same question asked in Lecture 48.4.

## Answers to the questions

1. Because it is a new browser context with no cookies: contexts do not share a login, and nothing gave this one the saved state (Lecture 48.3).
2. `state-load`. In the real CLI run it printed `await page.context().setStorageState('admin-auth.json');` (Lecture 48.3). In a test, `browser.newContext({ storageState })` gives the context the saved state from the start.
3. No. Each named session is its own browser with its own cookies and login; the lesson's `two-sessions.spec.ts` signs two contexts in as admin and viewer and checks each shows its own role (Lecture 48.3).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, Orderly started by the shared config with an in-memory database, `ORDERLY_PORT=4257`). Real output, trimmed to the lines that matter.

`broken.spec.ts`:

```text
  ✘  1 course/production/activities/48-playwright-cli-and-skills/debug/broken.spec.ts:5:1 › a saved admin session survives a restart (5.2s)

    Error: expect(page).toHaveURL(expected) failed

    Expected pattern: /\/dashboard$/
    Received string:  "http://localhost:4257/login?next=%2Fdashboard"
    Timeout: 5000ms

    Call log:
      - Expect "toHaveURL" with timeout 5000ms
  ...
  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  ✓  3 course/production/activities/48-playwright-cli-and-skills/debug/fixed.spec.ts:5:1 › a saved admin session survives a restart (211ms)
  3 passed (1.4s)
```
