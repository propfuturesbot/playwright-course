# 43.1 Why a cloud grid at all

- **Type:** demo
- **Code:** `emulated-phone.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

What Playwright's phone emulation really is. `test.use({ ...devices['Pixel 7'] })` gives Orderly's sign-in page a
412-pixel-wide viewport, an Android user agent and touch, and the page responds to that. The second test shows
what emulation does not change: the engine is still Playwright's own bundled Chromium build, and
`navigator.platform` still names the machine running the test (MacIntel on the Mac, Linux x86_64 on the Linux
recorder), not a phone. That gap (a real Android phone, its own browser build, its own hardware) is what a cloud
grid like BrowserStack rents out (43.2 to 43.4).

## Commands on camera

```sh
npx playwright test course/lessons/43-01-why-a-cloud-grid-at-all --project=chromium
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 2 tests using 1 worker
viewport: { width: 412, height: 839 }
user agent: Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.8195.19 Mobile Safari/537.36
touch points: 1
  ✓  1 [chromium] › course/lessons/43-01-why-a-cloud-grid-at-all/emulated-phone.spec.ts:7:1 › what emulation changes (88ms)
engine: chromium 160.0.8195.19
platform: MacIntel
  ✓  2 [chromium] › course/lessons/43-01-why-a-cloud-grid-at-all/emulated-phone.spec.ts:22:1 › what it does not change (59ms)
  2 passed (1.4s)
```

On the Linux recorder the platform line reads `Linux x86_64`; the test accepts MacIntel, Linux x86_64 or Win32.

## Deliberate failure

None.

## VERIFY

- Resolved: `devices['Pixel 7']` in Playwright 1.66.0 sets viewport 412 x 839, an Android 14 user agent,
  `isMobile` and `hasTouch` (real values above); emulation: https://playwright.dev/docs/emulation.
- Resolved: `browser.version()` and `browserType().name()` print the bundled Chromium build.
- Open: the real Android session on BrowserStack (43.4) on recording day.
