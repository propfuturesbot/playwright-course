# 44.4 BrowserStack, Sauce Labs, Playwright Workspaces or self-hosted

- **Type:** demo
- **Code:** `four-routes.spec.ts` (reads 43.2's and 44.1's real folders and the 43.2 workflow)
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Same tests, different config. Test 1 compares `todo.spec.ts` from 43.2 (BrowserStack) and 44.1 (Sauce) without
their comments: the same code, "add a to-do item". Test 2 reads where each vendor's Playwright version lives: the
43.2 workflow installs `@playwright/test@1.65.2` for the BrowserStack SDK, `.sauce/config.yml` pins `1.63.0`, and
both differ from our 1.66.0. Test 3 is the self-hosted route on this machine: it starts `npx playwright run-server
--port 9411` (what the Playwright Docker image runs), connects with `chromium.connect`, opens Orderly's login page
through it, and compares the remote browser's version with the Chromium our own Playwright launches: the same
build, so no lag. Playwright Workspaces (Azure) is not run: it needs an Azure subscription.

## Commands on camera

```sh
npx playwright test course/lessons/44-04-browserstack-sauce-labs-playwright-workspaces-or-self-hosted --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 3 tests using 1 worker

same test on both: add a to-do item
  ✓  1 [chromium] › four-routes.spec.ts:18:1 › both vendors ran the same test (2ms)
local:        1.66.0
BrowserStack: 1.65.2 (workflow pin)
Sauce:        1.63.0 (.sauce/config.yml)
  ✓  2 [chromium] › four-routes.spec.ts:26:1 › each vendor pins its own Playwright (1ms)
server: ws://[::1]:9411/
remote Chromium 160.0.8195.19
local Chromium  160.0.8195.19
  ✓  3 [chromium] › four-routes.spec.ts:40:1 › self-hosted: run-server is our own version (645ms)

  3 passed (981ms)
```

The two real vendor runs of that same test: GitHub run 49123450586 (43.2, BrowserStack, success) and 49123867109
(44.1, Sauce, success). Recorded by `course/video/captures/44-04/capture.spec.ts`: this run in the terminal, then
both public run pages (nothing runs on a vendor).

## Deliberate failure

None.

## VERIFY

- Resolved: versions from the committed files; both vendor runs green on 2026-12-13 (`gh run view`).
- Resolved: `run-server --port` from `npx playwright run-server --help` (1.66.0).
- Open: Workspaces trial terms (30 days, 100 minutes) and vendor versions on recording day (outline VERIFY).
