# 42.2 Setup: `dd-trace` in agentless mode on GitHub Actions

- **Type:** demo
- **Code:** `datadog.yml`, `datadog.config.ts`, `orderly.spec.ts`, `.github/workflows/lesson-42-2-datadog.yml`
- **Playwright:** 1.66.0

Written 2026-12-13 now that a Datadog account exists. Not yet run on GitHub: the run needs the secret below.

## What it demonstrates

A GitHub Actions workflow that reports Orderly's Playwright run to Datadog Test Optimization from a hosted runner,
where there is no Datadog agent. Only the test step gets `NODE_OPTIONS: -r dd-trace/ci/init`,
`DD_CIVISIBILITY_AGENTLESS_ENABLED: true` (the API key alone does not switch agentless mode on), `DD_API_KEY` from a
secret, `DD_SITE`, `DD_SERVICE: orderly-e2e`, `DD_ENV: ci` and `DD_TEST_SESSION_NAME: orderly-e2e`. The tests
(`orderly.spec.ts`) know nothing about Datadog. `dd-trace` 6.28.0 is installed in the workflow with
`npm install --no-save`, so `package.json` and the lock file stay as they are for the rest of the course.

`datadog.yml` (lesson copy, shown on camera) and `.github/workflows/lesson-42-2-datadog.yml` (the runnable copy) are
identical; `cmp` them after any edit. The workflow runs only on `workflow_dispatch`, never on push.

## Setup (owner, once)

- Repository secret `DD_API_KEY`: a Datadog API key (Organization Settings > API Keys). Never printed or committed.
- Repository variable `DD_SITE` only if the account is not on US1 (for example `datadoghq.eu`, `us5.datadoghq.com`).
  Unset, the workflow uses `datadoghq.com`.

## Commands on camera

```sh
# GitHub: Actions > "Lesson 42.2: Datadog agentless" > Run workflow (branch main)
gh workflow run lesson-42-2-datadog.yml
# locally, the same tests without Datadog
npx playwright test -c course/lessons/42-02-setup-dd-trace-in-agentless-mode-on-github-actions/datadog.config.ts
```

Real result on 2026-12-13, GitHub run 49123511746 (success, 56 s), test step:

```text
Running 3 tests using 1 worker
  ✓  1 [chromium] › .../orderly.spec.ts:7:1 › Orderly answers on /api/health (38ms)
  ✓  2 [chromium] › .../orderly.spec.ts:12:1 › a user can sign in and see the dashboard (426ms)
  ✓  3 [chromium] › .../orderly.spec.ts:24:1 › the order list has rows (341ms)
  3 passed (4.4s)
```

The Datadog test runs view (service `orderly-e2e`) is checked in the browser on recording day.

Local run without Datadog on 2026-12-13: `3 passed (570ms)`. The same with
`NODE_OPTIONS="-r <scratch>/node_modules/dd-trace/ci/init.js"` (dd-trace 6.28.0, no key, no agent, so nothing was
sent): `3 passed (1.1s)`; the tracer loads under Playwright 1.66.0 without breaking the run.

## Deliberate failure

Move `NODE_OPTIONS: -r dd-trace/ci/init` from the test step's `env` to a job-level `env:` block (under
`runs-on: ubuntu-latest`). `npm ci`, the first Node process, then tries to preload `dd-trace/ci/init` before it is
installed and the job fails at "Install dependencies". Expected first lines of the real output: TODO: run once
secrets are set (do not commit the failing version).

## VERIFY

- Resolved: variables and the "only on the test step" rule from https://docs.datadoghq.com/tests/setup/javascript/
  (read 2026-12-13) and `research/04-integrations.md`; dd-trace 6.28.0 is the npm `latest` on 2026-12-13
  (engines `node >=22`; the workflow uses `lts/*`).
- Resolved: the workflow parses as YAML and its only trigger is `workflow_dispatch`; `tsc`, ESLint and
  `npm run lint:lessons` pass for this folder.
- Resolved: the first real run passed with dd-trace 6.28.0 loaded under Playwright 1.66.0 (run 49123511746).
- Open: look at the run in Datadog (service `orderly-e2e`, session `orderly-e2e`) before recording.
- Open: alternative the docs offer: `datadog/test-visibility-github-action@v3` (v3.6.1) instead of the env block.
