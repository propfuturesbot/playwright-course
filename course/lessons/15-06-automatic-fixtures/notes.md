# 15.6 Automatic fixtures

- **Type:** demo
- **Code:** `fixtures.ts`, `console-watch.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A `consoleWatch` fixture declared with `{ auto: true }`: no test asks for it, yet it runs for every test, like a
global `beforeEach` and `afterEach` written once. Before `use()` it starts collecting the page's console messages
and uncaught errors; after `use()` it checks `testInfo.status !== testInfo.expectedStatus` and only then writes the
log to `testInfo.outputPath('console.txt')` and attaches it. On Orderly's broken page, which logs errors on
purpose, a passing test leaves no attachment; the same test failing carries the full console log in its report.

## Commands on camera

```sh
npx playwright test console-watch.spec.ts
npx playwright show-report
```

Real result on 2026-12-12: `2 passed (896ms)`, and neither test has an attachment.

## Deliberate failure

"Fail on the broken page and get the log". Edit `console-watch.spec.ts` (do not commit it), then run the same
command:

- old text: `    page.getByText('Image request: Image failed to load'),`
- new text: `    page.getByText('Image request: Image loaded'),`

Real output on 2026-12-12 (paths shortened):

```text
  ✓  1 [chromium] › …/console-watch.spec.ts:23:1 › the dashboard opens (138ms)
  ✘  2 [chromium] › …/console-watch.spec.ts:11:1 › the broken page shows its image result (5.1s)

    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Image request: Image loaded')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    attachment #1: console (text/plain) ────────────────────────────────────────
    test-results/…-page-shows-its-image-result-chromium/attachments/console-e960d9dd….txt
    ─────────────────────────────────────────────────────────────────────────────

  1 failed
  1 passed (5.9s)
```

The attached file of a second identical run:

```text
error: Failed to load resource: the server responded with a status of 404 (Not Found)
error: Orderly broken page: this console error is intentional.
warning: Orderly broken page: this console warning is intentional.
error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
uncaught: Orderly broken page: this uncaught error is intentional.
```

The passing dashboard test, in the same run, has no attachment.

## VERIFY

- Resolved: `{ auto: true }`; the docs example uses `testInfo.status !== testInfo.expectedStatus` and
  `testInfo.outputPath('logs.txt')`; global `beforeEach/afterEach` via an auto fixture and global
  `beforeAll/afterAll` via `{ scope: 'worker', auto: true }` (test-fixtures, research/01 lines 358 and 365).
- Resolved: the docs example attaches with `testInfo.attachments.push(...)`; this lesson uses
  `testInfo.attach(name, { path })`, the TestInfo method that also copies the file into the results.
- Resolved: page facts from the running app: heading "Broken page"; the text "Image request: Image failed to load";
  the console texts above. The two "Failed to load resource" lines are written by Chromium, not by the app.
- Open: interview question 2 (when automatic worker fixtures run relative to `beforeAll`) is not shown in code.
- Open (recording): the HTML report, and /playground/broken with the DevTools Console panel.
