# 44.1 The `saucectl` model: your tests run inside Sauce

- **Type:** demo
- **Code:** `.sauce/config.yml`, `sauce.config.ts`, `todo.spec.ts`, `sauce.yml`, `.github/workflows/lesson-44-1-sauce.yml`
- **Playwright:** 1.66.0 (the suite runs on Sauce's 1.63.0)

Written 2026-12-13 now that a Sauce Labs account exists. Not yet run: needs the credentials below.

## What it demonstrates

`saucectl` bundles `rootDir` (this folder), uploads it and runs it inside a Sauce virtual machine; it is not a
remote browser. `.sauce/config.yml` is narrated key by key: `apiVersion: v1alpha`, `kind: playwright`,
`sauce.region`, `sauce.concurrency: 1`, `playwright.version: 1.63.0` and `configFile: sauce.config.ts`, one suite on
`Windows 11` with `browserName: chromium`, and `artifacts.download` for `junit.xml`. The test opens a public page
(demo.playwright.dev), so this first run needs no tunnel; Orderly comes in 44.2.

Version gap: the course is on Playwright 1.66.0; Sauce's supported list (read 2026-12-13 on
https://docs.saucelabs.com/web-apps/automated-testing/playwright/) still ends at 1.63.0 (Node 24, EOL 2027-10-22),
three minor versions behind. `playwright.version` can also point at `package.json`, but that would ask for 1.66.0,
which Sauce does not offer, so the version is pinned. The folder has its own small config because the repo config
uses `webServer` and paths outside `rootDir`, which do not exist in Sauce's VM.

Deviation from the outline: it says "against the hosted Orderly copy". There is no hosted Orderly, so 44.1 runs a
public page and 44.2 reaches Orderly through Sauce Connect.

## Setup (owner, once)

- Repository secrets `SAUCE_USERNAME` and `SAUCE_ACCESS_KEY` (Sauce: Account > User Settings).
- Optional repository variable `SAUCE_REGION` (`us-west-1` default, or `eu-central-1`) if the account is in the EU.
- Locally: `npm install -g saucectl` (0.217.0 on 2026-12-13) and `saucectl configure`, or export the two variables in
  your own shell (never commit them).

## Commands on camera

```sh
cd course/lessons/44-01-the-saucectl-model-your-tests-run-inside-sauce
saucectl run
# or on GitHub: Actions > "Lesson 44.1: saucectl run" > Run workflow
gh workflow run lesson-44-1-sauce.yml
```

Real results on 2026-12-13:

- First run 49123453174 failed before any test ran: `SyntaxError: Invalid regular expression: /**/*.spec.ts/gi:
  Nothing to repeat`. Sauce's Playwright runner builds a RegExp from `testMatch`, so the glob from the YAML
  reference's example does not work. Fixed: `testMatch: ['.*\.spec\.ts']`.
- Second run 49123867109 (success):

  ```text
  INF Suite started. browser=chromium platform="Windows 11" suite="todo on Windows 11 chromium"
  INF Suite passed. passed=true suite="todo on Windows 11 chromium"
    ✔    todo on Windows 11 chromium            18s    passed    chromium 153    Windows 11           1
    ✔    All suites have passed                 19s
  ```

  The uploaded `sauce-artifacts` held `todo-on-Windows-11-chromium/junit.xml` (1 test, 0 failures), downloaded by
  `artifacts.download`, one folder per suite.

Local without an account on 2026-12-13: `saucectl --version` prints `saucectl version 0.217.0`;
`saucectl run --dry-run` stops with "no credentials set", so the config itself is not validated by saucectl yet.

## Deliberate failure

None.

## VERIFY

- Resolved: keys from https://docs.saucelabs.com/web-apps/automated-testing/playwright/yaml/ and the action inputs
  (`working-directory`, `region`, `tunnel-name`) from `saucelabs/saucectl-run-action` v4.5.0 `action.yml`.
- Resolved: `todo.spec.ts` carries `@external`, so the repo's default run skips it; YAML parses; `tsc`, ESLint and
  `npm run lint:lessons` pass.
- Resolved (run 49123867109): Sauce's runner accepted the TypeScript config and spec with no `package.json`.
- Resolved: `testMatch` is a regular expression for saucectl's Playwright runner, not a glob (first run's error).
- Open: the YAML reference shows `browserName` both under `params` and directly under the suite; `params` is used.
- Open: trial is 60 minutes: record in one take.
