# Debugging session 16: The phone that would not grow

## The situation

The team wants a "big touch screen" profile: Pixel 5 touch and mobile behaviour with a 1280 x 800 landscape viewport. On that width the Orderly store must show its "Sign in" link, which it hides only below 900 px. The test fails every time: the link is not found.

## Your task

Find out why the test fails, fix `debug/broken.spec.ts` with the smallest change, and explain the cause in one or two
sentences. Run it from the repository root (the shared config starts Orderly for you):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 16-projects-browsers-and-emulation/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect, devices } from '@playwright/test';

// A big touch screen: Pixel 5 touch and mobile behaviour,
// with a landscape tablet's viewport.
test.use({
  viewport: { width: 1280, height: 800 },
  ...devices['Pixel 5'],
});

test('a big touch screen keeps the sign-in link', async ({ page }) => {
  await page.goto('/');
  // The store hides "Sign in" only below 900 px.
  await expect(
    page.getByRole('link', { name: 'Sign in', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('region', { name: 'Featured product' })
    .getByRole('button', { name: 'Add to cart' })
    .tap();
  await expect(
    page.getByRole('link', { name: 'Cart, 1 item' }),
  ).toBeVisible();
});
```

## Hints

1. Log `page.viewportSize()` at the start of the test. Is it 1280 wide?
2. Look at the order of the keys inside `test.use({...})`. What happens in a JavaScript object literal when the same key appears twice?
3. Run `npx tsc --noEmit` on the file, or look at what your editor underlines.

## Questions

1. Which value of `viewport` did the browser actually get, and where did it come from?
2. Why is a spread device descriptor followed by your overrides the safe order?
3. The test uses `tap()`. Which descriptor setting makes `tap()` work, and would it still work if you dropped the device spread and set only `viewport`?

## Solution

```ts
// Spread the device first, then override: the later key wins.
test.use({
  ...devices['Pixel 5'],
  viewport: { width: 1280, height: 800 },
});
```

In an object literal the later key wins. The broken version put `viewport` first and then spread `devices['Pixel 5']`, whose own `viewport` (393 x 727) replaced it. At 393 px the store's CSS hides "Sign in", so the assertion could never pass. Spread the device first and override after it, as the lecture's "Small phone" project does (Lecture 16.4). `test.use` takes the same keys as a project's `use` (Lecture 16.5).

## Answers to the questions

1. 393 x 727, the Pixel 5 descriptor's own viewport. The spread came after the override and replaced it (Lecture 16.4).
2. Because the later key wins: spreading first takes every setting of the device, and anything written after it replaces only that one setting (Lecture 16.4).
3. `hasTouch`, set by the Pixel 5 descriptor; `tap()` needs it. With only `viewport` set there would be no touch support, so you would lose the touch behaviour the profile is for (Lecture 16.4).

## Verified runs

2026-12-13, Playwright 1.66.0, Chromium, `ORDERLY_PORT=4253` (paths shortened). `broken.spec.ts`:

```text
Running 1 test using 1 worker
  ✘  1 16-projects-browsers-and-emulation/debug/broken.spec.ts:10:1 › a big touch screen keeps the sign-in link (5.2s)
  1) 16-projects-browsers-and-emulation/debug/broken.spec.ts:10:1 › a big touch screen keeps the sign-in link 
    Error: expect(locator).toBeVisible() failed
    Locator: getByRole('link', { name: 'Sign in', exact: true })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
    Call log:
      - Expect "toBeVisible" getByRole('link', { name: 'Sign in', exact: true }) with timeout 5000ms
      - waiting for getByRole('link', { name: 'Sign in', exact: true })
      13 |   await expect(
      14 |     page.getByRole('link', { name: 'Sign in', exact: true }),
    > 15 |   ).toBeVisible();
         |     ^
      16 |   await page
      17 |     .getByRole('region', { name: 'Featured product' })
      18 |     .getByRole('button', { name: 'Add to cart' })
        at 16-projects-browsers-and-emulation/debug/broken.spec.ts:15:5
  1 failed
    16-projects-browsers-and-emulation/debug/broken.spec.ts:10:1 › a big touch screen keeps the sign-in link 
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
Running 3 tests using 3 workers
  ✓  1 16-projects-browsers-and-emulation/debug/fixed.spec.ts:11:1 › a big touch screen keeps the sign-in link (229ms)
  3 passed (1.4s)
```
