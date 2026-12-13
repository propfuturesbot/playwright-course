# 42.4 What is not supported, and what it costs

- **Type:** demo
- **Code:** `junit-upload.yml`, `junit.config.ts`, `.github/workflows/lesson-42-4-datadog-junit.yml`
- **Playwright:** 1.66.0

Written 2026-12-13 now that a Datadog account exists. Not yet run on GitHub: the run needs the secret below.

## What it demonstrates

The fallback without the tracer: the same Orderly tests as 42.2 (`junit.config.ts` points `testDir` at the 42.2
folder) write `test-results/junit.xml`, and `datadog-ci junit upload --service orderly-e2e-junit` sends it, with
`if: always()` so a failed run is still uploaded. The upload reads `DATADOG_API_KEY` and `DATADOG_SITE`, not the
tracer's `DD_API_KEY` / `DD_SITE`; the workflow maps the same secret and variable to those names. On camera:
the thinner run in Datadog next to 42.2's, Test Impact Analysis's compatibility list without Playwright, and the
price list.

`junit-upload.yml` and `.github/workflows/lesson-42-4-datadog-junit.yml` are identical; only `workflow_dispatch`.

## Setup (owner, once)

Secret `DD_API_KEY`, variable `DD_SITE` if not on US1 (as 42.2). `@datadog/datadog-ci` 5.30.0 runs with
`npx --yes`; nothing is added to `package.json`.

## Commands on camera

```sh
gh workflow run lesson-42-4-datadog-junit.yml
# locally, the JUnit file only
npx playwright test -c course/lessons/42-04-what-is-not-supported-and-what-it-costs/junit.config.ts
```

Real result on 2026-12-13, GitHub run 49123700242 (success, 46 s). The upload step:

```text
Uploading jUnit XML test report file in course/lessons/42-04-what-is-not-supported-and-what-it-costs/test-results/junit.xml
✅ Uploaded 1 files in 0.388 seconds.
Syncing git metadata...
✅ Synced git metadata in 0.456 seconds.
* View detailed reports on Datadog (they can take a few minutes to become available)
```

The thinner JUnit run in Datadog (service `orderly-e2e-junit`) is checked in the browser on recording day.

Local on 2026-12-13: `3 passed (540ms)` and `test-results/junit.xml` written in this folder (575 bytes).
`datadog-ci junit upload --help` (5.30.0) lists `--service`, `--tags`, `--xpath-tag`, `--logs`, `--dry-run`;
even `--dry-run` stops without an API key, so the upload itself is untested.

## Deliberate failure

None.

## VERIFY

- Resolved: command and variable names from https://docs.datadoghq.com/tests/setup/junit_xml/ (read 2026-12-13).
- Resolved: the workflow parses as YAML; `tsc`, ESLint and `npm run lint:lessons` pass.
- Open: prices ($20 / $24 / $29 per committer per month in the research file) and trial length on recording day;
  the Test Impact Analysis compatibility list (no Playwright) on recording day.

## Lesson spec for the code walk (added 2026-12-13)

Owner rule: every lecture shows real code and a real run. `junit-file.spec.ts` runs `junit.config.ts` (the 42.2 tests) in a child process, reusing the Orderly on port 4100, then reads `test-results/junit.xml`: 3 test cases, 0 failures, a test name, and no trace. It shows on a real local run what the JUnit fallback carries and what it leaves out.

Real result on 2026-12-13: `npx playwright test course/lessons/42-04-what-is-not-supported-and-what-it-costs`: `1 passed (1.3s)` together with 52.1's three tests (chromium, Orderly on 4100).
