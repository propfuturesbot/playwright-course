# 41.2 Setting up `allure-playwright`

- **Type:** demo
- **Code:** `allure.config.ts`, `allurerc.mjs`, `orderly.spec.ts`, `package.json`
- **Playwright:** 1.66.0

## What it demonstrates

`allure.config.ts` keeps the `line` reporter and adds `allure-playwright` with `resultsDir` (this folder's
`allure-results/`). The reporter only writes raw results: one `*-result.json` per test. The Allure 3 tool (npm
package `allure`) reads `allurerc.mjs` from the folder it runs in (`name`, `output`, the `awesome` plugin), turns
the results into a report with `generate` and serves it with `open`.

The repository's `package.json` now has `allure-playwright` 3.16.0, `allure-js-commons` 3.16.0 and `allure`
3.34.1 as devDependencies (added 2026-12-13 for section 41). `allure-playwright` 3.16.0 declares
`@playwright/test >=1.62.0` and runs on 1.66.0. The `allure` tool needs Node 22.18 or newer.

## Commands on camera

From the repository root, with `L=course/lessons/41-02-setting-up-allure-playwright`:

```sh
npx playwright test -c $L/allure.config.ts
ls $L/allure-results
cd $L && npx allure generate allure-results
npx allure open --port 9330 $L/allure-report
```

Real results on 2026-12-13: `3 passed`; `allure-results/` holds three `*-result.json` files; `generate` prints
nothing and writes `allure-report/`; `open` prints `Allure is running on http://localhost:9330. Press CTRL+C to
stop.` The report shows "Orderly", 3 passed, 100%, the suite `playwright-course > orderly.spec.ts`, and each test
page with its labels and its test body as steps (Before Hooks, Navigate, Fill, Expect, After Hooks).

Gotchas found on the run: `allure generate` resolves `output` against the shell's folder, not `--cwd`, so it runs
from the lesson folder; `allure-playwright` never empties `allure-results/`, so delete it before a fresh run; and
`allure open` always tries to open the desktop's default browser.

Recorded by `course/video/captures/41-02/capture.spec.ts` (the docs' setup part, the run, generate, open, the
overview and one test page).

## Deliberate failure

None.

## VERIFY

- Resolved: installation and reporter options from https://allurereport.org/docs/playwright/ and the config file
  names (`allurerc.js|mjs|cjs|ts|mts|cts|json|yaml|yml`) from https://allurereport.org/docs/v3/configure/ (read
  2026-12-13).
- Resolved: `npx allure --version` prints 3.34.1; the run above is real.
- Open: the recording worker needs Node 22.18 or newer for the `allure` tool.
