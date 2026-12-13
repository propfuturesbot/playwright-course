# Debugging session 36: The secret that never reached the test

## The situation

The hosted-admin test signs in to Orderly as the admin. On the author's laptop it is green, because the author exported `ADMIN_EMAIL` and `ADMIN_PASSWORD` in their shell. In the GitHub Actions job it goes red at the first `fill`, although the repository secrets exist and the workflow step hands them over.

The workflow step (from lecture 36.7) passes the secrets like this:

```yaml
- name: Run the hosted tests
  env:
    ORDERLY_ADMIN_EMAIL: ${{ secrets.ADMIN_EMAIL }}
    ORDERLY_ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}
```

## Your task

Reproduce the CI step on your machine: set the two variables exactly as the workflow step sets them, run the test, read the error, and fix `broken.spec.ts` so it passes with these variables and skips (not fails) when they are missing, as a fork's pull request would get them. Do not look at `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4256 ORDERLY_ADMIN_EMAIL=admin@orderly.test ORDERLY_ADMIN_PASSWORD=orderly123 \
  npx playwright test -c course/production/activities 36-github-actions-from-zero/debug/broken.spec.ts
```

The email and password are Orderly's public demo credentials (app/README.md), not a real secret.
`ORDERLY_PORT` picks the port of the local Orderly that the shared config starts.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Runs in the "Run the hosted tests" step. The workflow hands the
// repository secrets ADMIN_EMAIL and ADMIN_PASSWORD to that step as
// ORDERLY_ADMIN_EMAIL and ORDERLY_ADMIN_PASSWORD (Lecture 36.7).
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

test('the admin signs in on the hosted copy', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email!);
  await page.getByLabel('Password').fill(password!);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
```

## Hints

1. Read the error message word by word. What value did `fill` receive?
2. Compare the names the test reads from `process.env` with the names in the step's `env:` block. Which side is the secret's name and which is the variable's name?
3. Run the test once with no variables at all. What should a fork's pull request see: a red test, or a skipped one?

## Questions

1. Why was the test green on the author's laptop and red in CI, with the same code?
2. In the YAML, `ADMIN_EMAIL` appears on the right side and `ORDERLY_ADMIN_EMAIL` on the left. Which one can the test read, and why?
3. Why should the fixed test skip when the variables are empty, instead of failing?

## Solution

```ts
const email = process.env.ORDERLY_ADMIN_EMAIL;
const password = process.env.ORDERLY_ADMIN_PASSWORD;

test('the admin signs in on the hosted copy', async ({ page }) => {
  // A fork's pull request gets no secrets: skip, do not fail.
  test.skip(!email || !password, 'No admin secret in this run');
  // ... the sign-in steps are unchanged
```

The test read `ADMIN_EMAIL` and `ADMIN_PASSWORD`, the names of the repository secrets. A secret is not an environment variable on the runner: the workflow reads it with `${{ secrets.ADMIN_EMAIL }}` and hands it to one step under the name on the left of `env:`, here `ORDERLY_ADMIN_EMAIL` (Lecture 36.7). So in CI `process.env.ADMIN_EMAIL` is undefined, and `fill(undefined)` throws. On the laptop it worked only because the author's shell happened to export the secret's name.

The guard `test.skip(!email || !password, ...)` is the second half of the fix. With the exception of `GITHUB_TOKEN`, secrets are not passed to the runner when a workflow is triggered from a fork, and an unset secret reads as an empty string, so the test must skip there instead of failing (Lecture 36.7). The credentials stay in the repository settings, never in the code or the YAML file (Lecture 36.7).

## Answers to the questions

1. The laptop's shell exported `ADMIN_EMAIL`, so the wrong name happened to have a value. The runner only has the variables the step's `env:` block defines, and that block defines `ORDERLY_ADMIN_EMAIL` and `ORDERLY_ADMIN_PASSWORD` (Lecture 36.7).
2. The left side, `ORDERLY_ADMIN_EMAIL`, is the environment variable the step sees. The right side, `secrets.ADMIN_EMAIL`, is the name of the secret in the repository settings; only the workflow expression can read it (Lecture 36.7).
3. A pull request from a fork gets no secrets, so the values are empty there. That is expected, not a defect in the app or the test, so the honest result is "skipped". The lesson's run without variables shows `1 skipped` (Lecture 36.7).

## Verified runs

2026-12-13, macOS, Playwright 1.66.0, Orderly started by the shared config on port 4256. (During verification `--output` pointed to a private folder, because several sessions shared the activities `test-results` folder. The results do not depend on it.)

Broken, with the variables the workflow step sets (exit 1):

```text
Running 1 test using 1 worker

  ✘  1 course/production/activities/36-github-actions-from-zero/debug/broken.spec.ts:9:1 › the admin signs in on the hosted copy (115ms)

    Error: locator.fill: value: expected string, got undefined

    > 11 |   await page.getByLabel('Email').fill(email!);

  1 failed
```

The same broken file with the laptop's names (`ADMIN_EMAIL=... ADMIN_PASSWORD=...`): `1 passed (1.5s)`, which is why it looked fine locally.

Fixed, same variables, `--repeat-each=3` (exit 0):

```text
Running 3 tests using 3 workers
  3 passed (1.5s)
```

Fixed, no variables (a fork's pull request): `1 skipped`.
