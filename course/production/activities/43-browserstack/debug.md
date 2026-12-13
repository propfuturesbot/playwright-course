# Debugging session 43: The emulated phone that was supposed to replace a real one

## The situation

BrowserStack minutes are metered, so a teammate wants to drop the real Samsung Galaxy session from `browserstack.yml`. To prove it is not needed, they wrote a local test with `devices['Pixel 7']` that checks Orderly's sign-in page "on Android". It fails on every laptop and in CI, and they think Playwright's emulation is broken.

## Your task

Run the test, read which assertion fails and what value it received, and decide what this test can honestly prove. Then fix it so it checks what emulation really gives you.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 43-browserstack/debug/broken.spec.ts
```

Read the error, find the bug, fix it in a copy of `broken.spec.ts`, and run it again until it passes. Do not look at `fixed.spec.ts`.

## Broken test

```ts
import { test, expect, devices } from '@playwright/test';

// "Proof that sign-in works on Android, so we can drop the
// real-device session from browserstack.yml and save minutes."
test.use({ ...devices['Pixel 7'] });

test('sign-in page on an Android phone', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();

  const agent = await page.evaluate(() => navigator.userAgent);
  const platform = await page.evaluate(() => navigator.platform);
  expect(agent).toContain('Android');
  // The phone itself, not only a phone-shaped window.
  expect(platform).toContain('Android');
});
```

## Hints

1. Which line fails: the user agent check or the platform check? Look at the `Received string`.
2. Emulation sets a descriptor on Playwright's own browser. Which properties does a device descriptor set, and which come from the machine running the test?
3. The fix is not a different device name. It is a different claim.

## Questions

1. What does `devices['Pixel 7']` change, and what stays the same?
2. What would you lose if you dropped the real Android session from `browserstack.yml` because of this test?
3. The test passes on nobody's machine. Would it pass in CI on Linux? What would the error say there?

## Solution

Keep the emulation, and assert what it really sets: the Android user agent, the 412-pixel viewport and touch. Remove the claim that the browser is a phone:

```ts
const agent = await page.evaluate(() => navigator.userAgent);
const touch = await page.evaluate(() => navigator.maxTouchPoints);
expect(agent).toContain('Android');
expect(page.viewportSize()?.width).toBe(412);
expect(touch).toBeGreaterThan(0);
```

Why: emulation gives the page a 412-pixel viewport, an Android user agent and touch, but the engine is still Playwright's bundled Chromium and `navigator.platform` still names the machine running the test (MacIntel on a Mac, Linux x86_64 on Linux) (Lecture 43.1). A real Android phone with its own browser build is what the grid rents out; in Lecture 43.4 the same sign-in test ran unchanged on a real Samsung Galaxy S22 Ultra through the tunnel. The broken test was asking emulation to prove something only the real device can.

## Answers to the questions

1. It changes the viewport (412 x 839), the user agent (Android 14, Pixel 7), `isMobile` and touch. The browser engine (Playwright's own Chromium build) and `navigator.platform` stay those of the machine running the test (Lecture 43.1).
2. The only run on a real Android phone and its own browser. Emulation is good for layout; it is not a real device (Lectures 43.1, 43.4).
3. No. On the Linux recorder `navigator.platform` is `Linux x86_64` (Lecture 43.1), so the error would say `Received string: "Linux x86_64"` instead of `"MacIntel"`.

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, Orderly started by the shared config with an in-memory database, `ORDERLY_PORT=4257`). Real output, trimmed to the lines that matter.

`broken.spec.ts`:

```text
  ✘  1 course/production/activities/43-browserstack/debug/broken.spec.ts:7:1 › sign-in page on an Android phone (124ms)

    Error: expect(received).toContain(expected) // indexOf

    Expected substring: "Android"
    Received string:    "MacIntel"

      15 |   expect(agent).toContain('Android');
      16 |   // The phone itself, not only a phone-shaped window.
    > 17 |   expect(platform).toContain('Android');
  ...
  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  ✓  2 course/production/activities/43-browserstack/debug/fixed.spec.ts:7:1 › sign-in page on an emulated Pixel 7 (123ms)
  3 passed (1.3s)
```
