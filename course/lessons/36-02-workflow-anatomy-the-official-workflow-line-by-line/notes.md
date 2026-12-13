# 36.2 Workflow anatomy: the official workflow line by line

- **Type:** demo
- **Code:** `playwright.yml`, `first-ci-run.spec.ts`, `.github/workflows/ci.yml`
- **Playwright:** 1.66.0

## What it demonstrates

`playwright.yml` is the workflow `npm init playwright` generates, copied from https://playwright.dev/docs/ci-intro
line for line, with one added step because Orderly lives in `app/` and needs its own `npm ci`. It is read top to
bottom: the triggers (`push` and `pull_request` to `main` and `master`), one job on `ubuntu-latest`, and its steps:
checkout, `setup-node` with `lts/*`, `npm ci`, `npx playwright install --with-deps`, `npx playwright test`, and the
report upload with `if: ${{ !cancelled() }}`. The repository's own `.github/workflows/ci.yml` is the same file grown
up (type-check, lint, Orderly's own API tests). `first-ci-run.spec.ts` is what the clean runner proves first.

## Commands on camera

```sh
CI=1 npx playwright test course/lessons/36-02-workflow-anatomy-the-official-workflow-line-by-line --project=chromium
```

Real result on 2026-12-12 (fresh Orderly, repository config):

```text
Running 2 tests using 1 worker

  ✓  1 [chromium] › …/first-ci-run.spec.ts:5:1 › Orderly answers its health check (15ms)
  ✓  2 [chromium] › …/first-ci-run.spec.ts:11:1 › the demo admin signs in (226ms)

  2 passed (995ms)
```

`CI=1` is what every GitHub runner sets; the repository config then uses `retries: 2`, `workers: 1`, `forbidOnly`
and refuses to reuse a running Orderly (`reuseExistingServer: !process.env.CI`).

`python3 course/tools/verify-lesson.py course/lessons/36-02-workflow-anatomy-the-official-workflow-line-by-line` on 2026-12-12 (repository config, chromium):
`2 passed (930ms)`, then `VERIFY PASS`.

## Deliberate failure

None.

## VERIFY

- Resolved: the workflow text is copied from the docs source of https://playwright.dev/docs/ci-intro, read on
  2026-12-12 (`actions/checkout@v6`, `actions/setup-node@v6` with `node-version: lts/*`, step names "Install
  dependencies", "Install Playwright Browsers", "Run Playwright tests", `actions/upload-artifact@v5` with
  `if: ${{ !cancelled() }}`, `name: playwright-report`, `path: playwright-report/`, `retention-days: 30`, no
  `timeout-minutes`). YAML parsed with Ruby's YAML loader.
- Resolved (outline VERIFY, action majors): pinned to the docs' majors (`checkout@v6`, `setup-node@v6`,
  `upload-artifact@v5`), the same as the repository's running `ci.yml`. Newer majors exist (checkout v7,
  setup-node v7, upload-artifact v7, research/04 section 8); the lecture names them and says why we follow the docs.
- Resolved: `lts/*` resolves to an even Node release; Playwright 1.65+ supports Node 22, 24 and 26 (research/01).
- Open: the push that turns a real run green and the Actions tab with each step's log, recorded on the course repo.
  Not run here. TODO(recording).

## Real run on GitHub Actions

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126786103 (2026-12-13, `.github/workflows/lesson-36-2-workflow-anatomy.yml`, started by hand, runs this folder): success, `2 passed (2.7s)`, artifact `playwright-report`. Output saved by `gh` in `ci-run.txt` and `ci-log.txt`. The web page shows the steps signed out; step logs need a sign-in, so the log comes from `gh`. Recorded by `course/video/captures/36-02`.
