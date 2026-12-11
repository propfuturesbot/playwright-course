# 11.8 Screenshots and videos: the basics

- **Type:** demo
- **Code:** `screenshots.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three screenshots of Orderly, each saved into the test's own output folder with `testInfo.outputPath()`: the
dashboard as it is in the window (`page.screenshot({ path })`), the whole page (`fullPage: true`), and one element,
the order's "Line items" table (`locator.screenshot({ path })`), which is also attached to the report. Then video:
`test.use({ video: 'retain-on-failure' })` at the top of the file records every test and keeps the video only when
the test fails. A real failing run shows the kept `video.webm`.

## Commands on camera

```sh
npx playwright test screenshots.spec.ts
npx playwright show-report
```

Real result of the first command on 2026-12-10: `1 passed`; the output folder held `dashboard.png`,
`dashboard-full.png` and `order-lines.png`, and no video (the test passed). The report was not opened here.

## Deliberate failure

Edit `screenshots.spec.ts` (do not commit it), then run `npx playwright test screenshots.spec.ts`:

- old text: `{ name: 'Sales by category' }`
- new text: `{ name: 'Sales by region' }`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path):

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('table', { name: 'Sales by region' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

followed by `attachment #1: video (video/webm)` with the path
`test-results/<test folder>/video.webm`. The test's output folder then held `video.webm` and `error-context.md`.

## VERIFY

- Resolved (outline VERIFY "seven modes"): the `testOptions.video` API page, read on 2026-12-10, lists `'off'`
  (the default), `'on'`, `'on-first-retry'`, `'on-all-retries'`, `'retain-on-failure'`,
  `'retain-on-first-failure'` and `'retain-on-failure-and-retries'`. The Videos guide lists only four.
- Resolved: `page.screenshot` options `path` ("If no path is provided, the image won't be saved to the disk") and
  `fullPage` ("Defaults to `false`") are on the Page API page; element screenshots on the Screenshots guide. The
  Videos guide: "the video is only available after the page or browser context is closed".
- Resolved: the Best Practices page prefers traces to videos and screenshots for debugging on CI.
- Resolved: `test.use({ video: ... })` sets the option for one file; the config is not changed (the repository's
  config sets no `video` option, so every other test keeps the default `'off'`).
- Open: 1.66 `screencast.start({ path: 'video.mp4' })` is left out, as the outline says; re-read the docs for 1.66.
- Open: how the HTML report shows the video and the attached screenshot. TODO(recording).
