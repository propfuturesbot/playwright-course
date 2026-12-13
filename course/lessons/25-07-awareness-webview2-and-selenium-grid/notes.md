# 25.7 Awareness: WebView2 and Selenium Grid

- **Type:** concept
- **Code:** `connect-over-cdp.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The mechanism behind WebView2 support, run for real on any machine: Playwright attaching to a browser it did not
launch. The test starts Chromium itself with `--remote-debugging-port=9333` and its own user data folder (the way
a WebView2 app is started with a debugging port), waits until `/json/version` answers, connects with
`chromium.connectOverCDP()`, takes the first context and its first page (as the WebView2 docs do), opens Orderly's
sign-in page and checks its heading. A real WebView2 app needs Windows; Selenium Grid is covered in words only.

## Commands on camera

```sh
npx playwright test course/lessons/25-07-awareness-webview2-and-selenium-grid --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, the shared Orderly on port 4100):

```text
Running 1 test using 1 worker

connected to 160.0.8195.19
  ✓  1 [chromium] › …/connect-over-cdp.spec.ts:11:1 › attach to a running browser over CDP (476ms)

  1 passed (1.2s)
```

## Deliberate failure

None.

## VERIFY

- Resolved: WebView2 is reached with `browserType.connectOverCDP()` after starting the app with a remote debugging
  port, then `browser.contexts()[0]` and `context.pages()[0]`; parallel runs need a separate user data folder
  (playwright.dev/docs/webview2). Selenium Grid: Selenium 4 hub with Chrome or Edge via `SELENIUM_REMOTE_URL`,
  experimental (playwright.dev/docs/selenium-grid).
- Open: the browser started by the test is not the test runner's context, so the recorded run has no page video.
