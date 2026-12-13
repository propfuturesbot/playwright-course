# 44.3 Limits, version lag and cost

- **Type:** demo
- **Code:** `house-rules.spec.ts` (reads the 44.1 folder)
- **Playwright:** 1.66.0 (44.1's Sauce run uses 1.63.0)

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Sauce's documented limits, checked against the real folder saucectl uploaded in 44.1 (run 49123867109, green).
Test 1 reads the local `@playwright/test` version and `playwright.version` in `.sauce/config.yml`: 1.66.0 against
1.63.0, a lag of three minor versions, pinned on purpose. Test 2 reads `sauce.config.ts` without its comments and
checks it has no `launchOptions` (not allowed in projects; 44.1's comment says they break Sauce's Chrome lookup),
no `'html'` reporter (documented as not working as expected) and no `webServer`; and that `sauce.concurrency` (1)
fits the trial's 3 machines at once. Test 3 lists the test titles of the uploaded spec files and checks each is
plain printable ASCII, because Sauce rejects names with non-ASCII characters or emoji.

## Commands on camera

```sh
npx playwright test course/lessons/44-03-limits-version-lag-and-cost --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS):

```text
Running 3 tests using 1 worker

local: 1.66.0, Sauce: 1.63.0
lag: 3 minor
  ✓  1 [chromium] › …/house-rules.spec.ts:13:1 › Sauce runs a pinned, older Playwright (5ms)
launchOptions: absent
'html': absent
webServer: absent
concurrency: 1 of 3
  ✓  2 [chromium] › …/house-rules.spec.ts:23:1 › the uploaded config keeps the house rules (1ms)
todo.spec.ts: add a to-do item
  ✓  3 [chromium] › …/house-rules.spec.ts:40:1 › titles are plain ASCII (1ms)

  3 passed (335ms)
```

Recorded by `course/video/captures/44-03/capture.spec.ts`: this run in the terminal, then the public page of
44.1's real Sauce run and its job steps (nothing runs on Sauce).

## Deliberate failure

None. Found on the first try: checking the raw file failed (`Expected substring: not "launchOptions"`) because
44.1's comment names the rule; the test now strips `//` comments first.

## VERIFY

- Resolved: limits (HTML reporter and Trace Viewer, no `launchOptions` in projects, non-ASCII names rejected) and
  the version list from https://docs.saucelabs.com/web-apps/automated-testing/playwright/ as recorded in 44.1's
  notes and the outline (read 2026-12-13).
- Open: trial terms (28 days, 60 minutes, 3 concurrent machines) and the newest supported version on recording day.
