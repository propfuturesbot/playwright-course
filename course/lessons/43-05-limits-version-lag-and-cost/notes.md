# 43.5 Limits, version lag and cost

- **Type:** demo
- **Code:** `version-pin.spec.ts`, `.github/workflows/lesson-43-2-browserstack.yml`
- **Playwright:** 1.66.0 (the BrowserStack run of 43.2 uses 1.65.2)

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The version lag and the meter, read from the real files of 43.2's BrowserStack run. The first test reads the
local `@playwright/test` version (1.66.0) and the version the 43.2 workflow pins for BrowserStack
(`npm install --no-save @playwright/test@1.65.2`), prints the lag, and checks the pin is older and is installed
with `--no-save` so `package.json` stays on 1.66.0. The second test reads 43.2's `browserstack.yml`: two
platforms (Windows 11 `chrome`, OS X Sequoia `playwright-webkit`) times `parallelsPerPlatform: 1` gives two
sessions at once, which is what the meter counts.

## Commands on camera

```sh
npx playwright test course/lessons/43-05-limits-version-lag-and-cost --project=chromium
```

Real result on 2026-12-13:

```text
Running 2 tests using 1 worker
local: 1.66.0, BrowserStack: 1.65.2
lag: 1 minor version
  ✓  1 [chromium] › course/lessons/43-05-limits-version-lag-and-cost/version-pin.spec.ts:15:1 › the grid runs a pinned, older Playwright (2ms)
- os: Windows, browserName: chrome
- os: OS X, browserName: playwright-webkit
sessions at once: 2
  ✓  2 [chromium] › course/lessons/43-05-limits-version-lag-and-cost/version-pin.spec.ts:27:1 › the meter: platforms times parallels (1ms)
  2 passed (650ms)
```

The real BrowserStack run these files drove: GitHub run 49123450586 (2026-12-13, success, job 1 m 1 s),
`Running 2 tests using 2 workers`, then `2 passed (21.5s)`, one session per platform.

## Deliberate failure

None.

## VERIFY

- Resolved: BrowserStack's supported list ended at 1.65 on 2026-12-13 (43.2 notes); the pin and `--no-save` are
  in `.github/workflows/lesson-43-2-browserstack.yml`.
- Resolved: `parallelsPerPlatform` and `platforms` from 43.2's `browserstack.yml`; the run log shows 2 workers.
- Open: prices, trial minutes and the highest supported version on recording day (outline VERIFY).
