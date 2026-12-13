# Debugging session 44: The title that looks like plain text

## The situation

The Orderly suite in the folder saucectl uploads has a house-rule check copied from Lecture 44.3: every test title must be plain printable ASCII, because Sauce rejects names with non-ASCII characters or emoji. A new test, titled straight from its Jira story, fails the check locally. The title looks perfectly ordinary on screen.

## Your task

Run the spec. One test fails in `beforeEach` before its body runs. Find the character that breaks the rule and fix the title so the suite can go to Sauce.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 44-sauce-labs/debug/broken.spec.ts
```

Read the error, find the bug, fix it in a copy of `broken.spec.ts`, and run it again until it passes. Do not look at `fixed.spec.ts`.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// House rule from the Sauce run: every title must be plain
// printable ASCII, so check it here before saucectl uploads.
test.beforeEach(() => {
  expect(test.info().title).toMatch(/^[\x20-\x7E]+$/);
});

test('the sign-in page of Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});

// Title pasted from the Jira story.
test('the viewer’s dashboard after sign-in', async ({ page }) => {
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

1. The two titles look alike. Compare them character by character, not word by word.
2. Copy the received title into a terminal: `node -e "console.log([...'<title>'].map(c => c.charCodeAt(0)))"`. Which code is above 126?
3. Text pasted from Jira, Word or Slack often swaps straight quotes for typographic ones.

## Questions

1. Why check titles locally instead of waiting for the Sauce run to tell you?
2. Which other documented Sauce limits does the house-rules spec of Lecture 44.3 check?
3. Why is the check written as a regular expression over the character codes, and not as a list of banned characters?

## Solution

The title contains a typographic apostrophe, `’` (U+2019), pasted from the Jira story. It is outside printable ASCII (`\x20`-`\x7E`). Retype the title without it:

```ts
// Retyped: no curly apostrophe (U+2019) from the Jira story.
test('the viewer dashboard after sign-in', async ({ page }) => {
```

Why: Sauce's documented limits include rejecting test names with non-ASCII characters or emoji, and the house-rules spec checks each title against `/^[\x20-\x7E]+$/` (Lecture 44.3). The tests themselves run inside Sauce's VM after saucectl uploads the folder (Lecture 44.1), so a title Sauce rejects is found only after a full upload; locally the check fails in two milliseconds.

## Answers to the questions

1. Because saucectl bundles and uploads the folder and runs it inside Sauce's VM (Lecture 44.1); a rejected name is found only after the upload. Every Sauce run is metered machine time; the local check costs nothing.
2. That the uploaded `sauce.config.ts` has no `launchOptions` (not allowed in projects), no `'html'` reporter (documented as not working as expected) and no `webServer`, and that `sauce.concurrency` fits the trial's machines; it also compares the pinned Playwright version (1.63.0) with the local one (Lecture 44.3).
3. Because the rule is "plain printable ASCII": anything outside `\x20`-`\x7E` is out, including characters that look identical to allowed ones, like `’` and `'`. A list of banned characters would miss the next look-alike (Lecture 44.3).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, Orderly started by the shared config with an in-memory database, `ORDERLY_PORT=4257`). Real output, trimmed to the lines that matter.

`broken.spec.ts`:

```text
  ✘  1 course/production/activities/44-sauce-labs/debug/broken.spec.ts:17:1 › the viewer’s dashboard after sign-in (2ms)

    Error: expect(received).toMatch(expected)

    Expected pattern: /^[\x20-\x7E]+$/
    Received string:  "the viewer’s dashboard after sign-in"

      4 | // printable ASCII, so check it here before saucectl uploads.
      5 | test.beforeEach(() => {
    > 6 |   expect(test.info().title).toMatch(/^[\x20-\x7E]+$/);
  ...
  1 failed
  1 passed (1.3s)
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  ✓  3 course/production/activities/44-sauce-labs/debug/fixed.spec.ts:17:1 › the viewer dashboard after sign-in (340ms)
  6 passed (1.6s)
```
