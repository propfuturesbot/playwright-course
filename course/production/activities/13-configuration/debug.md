# Debugging session 13: The config option that does nothing

## The situation

The two tests open `/login` and call `/api/health` with relative paths, so they depend on `baseURL` from the config.
A teammate tidied the config and moved `baseURL` "to the top, where everyone can see it". Since then both tests fail
at their first line with "Invalid URL", and the runner itself prints no warning about the config.

## Your task

The bug is in the config, not in the spec. Find it and fix it. This session has its own config files, so run them
with `-c` from the repository root (each config starts Orderly on `ORDERLY_PORT` and stops it after the run):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4252 npx playwright test -c course/production/activities/13-configuration/debug/broken.config.ts
```

`broken.config.ts` runs `broken.spec.ts`; `fixed.config.ts` runs `fixed.spec.ts`. The two specs are the same tests.
Use any free port for `ORDERLY_PORT`. Do not look at `fixed.config.ts` until you have your own fix.

## Broken test

The spec (`broken.spec.ts`):

```ts
import { test, expect } from '@playwright/test';

// The spec is fine. Run it with the config next to it (-c).
test('the sign-in page opens through baseURL', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});

test('the API answers through baseURL', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
});
```

The config (`broken.config.ts`):

```ts
import { defineConfig } from '@playwright/test';

// Run with: ORDERLY_PORT=4252 npx playwright test -c <this file>
const port = Number(process.env.ORDERLY_PORT ?? 4100);

export default defineConfig({
  testDir: '.',
  testMatch: 'broken.spec.ts',
  // "Every test uses this address, so it goes at the top."
  baseURL: `http://localhost:${port}`,
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
  },
  // Starts Orderly for the run and stops it afterwards (lecture 13.5).
  webServer: {
    command: 'npm start',
    cwd: '../../../../../app',
    env: { PORT: String(port), ORDERLY_DB: ':memory:' },
    url: `http://localhost:${port}/api/health`,
    reuseExistingServer: !process.env.CI,
  },
});
```

## Hints

1. Orderly did start (the `webServer` waited for `/api/health`), so the server is not the problem. Look at the URL
   the navigation tried in the call log.
2. Open the config in VS Code, or type-check it. Does TypeScript accept every line?
3. Lecture 13.1 splits the options into two kinds. Which kind is `baseURL`, and where does that kind live?

## Questions

1. Why does the runner start, start Orderly and run the tests, instead of rejecting the config?
2. How can you catch this mistake before any test runs?
3. Name two options that belong at the top level and two that belong in `use`.

## Solution

Move `baseURL` into `use` (this is the only difference between the two configs):

```ts
  reporter: 'list',
  use: {
    // A use option: every test's page and request get it.
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
```

Run the fixed config:

```sh
ORDERLY_PORT=4252 npx playwright test -c course/production/activities/13-configuration/debug/fixed.config.ts
```

Why: the top level holds runner options, which decide how the run behaves; the `use` block holds what every test
gets, and `baseURL` is one of those. At the top level the option is simply not read: the runner does not reject it,
only the type check and the failing navigation give it away (Lecture 13.1).

## Answers to the questions

1. The runner does not reject the misplaced option. It is simply not read, so
   `page.goto('/login')` and `request.get('/api/health')` get no base to join with (Lecture 13.1).
2. Type-check the config. `npx tsc --noEmit` reported `error TS2769: No overload matches this call` on the
   misplaced line in Lecture 13.1, and the editor underlines it.
3. Top level: for example `testDir`, `fullyParallel`, `forbidOnly`, `retries`, `workers`, `reporter`,
   `webServer`. In `use`: for example `baseURL`, `trace` (Lectures 13.1 and 13.5).

## Verified runs

Run on 2026-12-13 with Playwright 1.66.0, `ORDERLY_PORT=4252`.

Broken (`2 failed`), tail of both failures:

```text
    Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
    Call log:
      - navigating to "/login", waiting until "load"

    TypeError: apiRequestContext.get: Invalid URL

      11 | test('the API answers through baseURL', async ({ request }) => {
    > 12 |   const response = await request.get('/api/health');
         |                                  ^
```

The type check of `broken.config.ts` (with the repository's `tsconfig.json` settings) on the same day:

```text
13-configuration/debug/broken.config.ts(10,3): error TS2769: No overload matches this call.
```

Fixed, with `--repeat-each=3`:

```text
  6 passed (1.4s)
```

Note: the repository's `tsconfig.json` does not include the activities folder, so a plain `npx tsc --noEmit` from
the root does not check these files. The check above used a throwaway tsconfig that extends the repository's one
and lists the debug files.
