# Debugging session 45: The result that has no TestRail case

## The situation

Orderly's results go to fixed TestRail cases with `trcli -n parse_junit --case-matcher name` (Lecture 45.5), so every title must carry its case ID. A test moved over from the old sync suite (Lecture 45.6 style) has an ID in its title, but the team's local mapping check fails it before it runs, and the release board would never see its result.

## Your task

Run the spec. Read the failing test's title and the pattern the check uses, and fix the title so the result lands on case 2.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 45-jira-and-testrail/debug/broken.spec.ts
```

Read the error, find the bug, fix it in a copy of `broken.spec.ts`, and run it again until it passes. Do not look at `fixed.spec.ts`.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Uploaded with `trcli -n parse_junit --case-matcher name`:
// each result lands on the TestRail case named in its title.
test.beforeEach(() => {
  const caseId = test.info().title.match(/\[C(\d+)\]/)?.[1];
  expect(caseId, 'no TestRail case ID in the title').toBeTruthy();
  test.info().annotations.push({ type: 'testrail', description: `C${caseId}` });
});

test('[C1] the sign-in page of Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});

// Moved over from the old sync suite.
test('C2 a seeded user signs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('viewer@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
```

## Hints

1. Both titles contain a C and a number. What does the check's regular expression require around them?
2. The name matcher reads IDs like `[C123] my test case`. Compare that with the failing title.
3. The old sync reporter of Lecture 45.6 used a different pattern (`/\bC\d+\b/`). Why did this title work there?

## Questions

1. What would happen to this test's result in the upload if the check were not there?
2. Why use `-n` with `--case-matcher name` instead of `-y` with the default matcher?
3. The config later gets a second project (firefox). What changes in the JUnit names, and does the case ID still match?

## Solution

Put the case ID in square brackets, the pattern trcli's name matcher reads:

```ts
// Brackets added: the pattern trcli reads is [C<digits>].
test('[C2] a seeded user signs in', async ({ page }) => {
```

Why: in Lecture 45.5 each title carries its TestRail case ID in square brackets (`[C1] the sign-in page of Orderly`), and trcli 1.16.1's parser reads `[C123] my test case`. `C2 a seeded user signs in` matched the old sync reporter's pattern (Lecture 45.6), but it gives the name matcher no `[C2]` to read, so the result has no case to land on. With `-n` trcli never creates cases, so it cannot make one for it either.

## Answers to the questions

1. trcli would find no `[C<digits>]` in the name, so the result would have no case to land on; with `-n` it does not create a new case for it (Lecture 45.5). Case 2 would show no result for this run.
2. `-n` never creates cases, so results only land on the existing case IDs. The lecture's `wrong` mode, `-y` with the default matcher, creates new cases: the duplicates (Lecture 45.5).
3. With `includeProjectInTestName: true` the names become `[chromium] [C2] ...` and `[firefox] [C2] ...`. trcli still finds `[C2]`; it skips `[chromium]` because that is not C plus digits (Lecture 45.5).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, Orderly started by the shared config with an in-memory database, `ORDERLY_PORT=4257`). Real output, trimmed to the lines that matter.

`broken.spec.ts`:

```text
  ✘  1 course/production/activities/45-jira-and-testrail/debug/broken.spec.ts:19:1 › C2 a seeded user signs in (2ms)

    Error: no TestRail case ID in the title

    expect(received).toBeTruthy()

    Received: undefined

       5 | test.beforeEach(() => {
       6 |   const caseId = test.info().title.match(/\[C(\d+)\]/)?.[1];
  ...
  1 failed
  1 passed (1.3s)
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  ✓  5 course/production/activities/45-jira-and-testrail/debug/fixed.spec.ts:19:1 › [C2] a seeded user signs in (354ms)
  6 passed (1.6s)
```
