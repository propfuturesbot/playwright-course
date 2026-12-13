# 41.6 Environment, categories, and Allure versus the HTML report

- **Type:** demo
- **Code:** `both.config.ts`, `allurerc.mjs`, `dashboard.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One run writes both reports. `both.config.ts`: `line`, `html`, and `allure-playwright` with `environmentInfo`
(browser, base URL, `os.platform()`, `process.version`), and `trace: 'retain-on-failure'`. `allurerc.mjs` reads the
app version from Orderly's `GET /api/version` when the report is generated and shows it in `variables`, and has
`categories.rules`: failed tests whose message matches `toContainText` go under "Wrong number on screen", broken
tests under "Broken tests". Then the same failure is opened in both reports.

## Commands on camera

From the repository root, with `L=course/lessons/41-06-environment-categories-and-allure-versus-the-html-report`:

```sh
REPORTER_DEMO=1 npx playwright test -c $L/both.config.ts
cd $L && npx allure generate allure-results
npx allure open --port 9330 $L/allure-report
npx playwright show-report $L/playwright-report --port 9323
```

Real results on 2026-12-13: `1 failed`, `2 passed`. Allure shows Variables "App version 0.1.0", Metadata
(browser chromium, base_url http://localhost:4100, os_platform, node_version), and a Categories tab with "Wrong
number on screen" (1). Categories tab, the category, the test: three clicks to the error, which also carries the
Playwright trace as an attachment. The HTML report: one click on the test shows the error, one more opens the
trace on the failed `Expect "toContainText"`.

Recorded by `course/video/captures/41-06/capture.spec.ts`.

## Deliberate failure

Built in, switched on with `REPORTER_DEMO=1` (never committed as failing): "open orders count" expects `17` and the
seed has 16: `Expected substring: "17"`, `Received string: "Open orders16"`.

## VERIFY

- Resolved: categories exist in Allure 3 (`categories.rules` with `name` and `matchers`; defaults "Product errors"
  and "Test errors"), `variables`, from https://allurereport.org/docs/v3/configure/ (read 2026-12-13). The title
  keeps "categories".
- Resolved: `environmentInfo` example from https://allurereport.org/docs/playwright/; in Allure 3's awesome report
  it shows as "Metadata".
- Open: `environmentInfo` keeps only the latest run's values when results are merged (outline); not run here.
