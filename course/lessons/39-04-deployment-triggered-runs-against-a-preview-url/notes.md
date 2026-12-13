# 39.4 Deployment-triggered runs against a preview URL

- **Type:** demo
- **Code:** `playwright-preview.yml`, `preview.config.ts`, `preview-smoke.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A workflow that fires on `deployment_status`, runs only when the deployment's state is `success`, and passes
`github.event.deployment_status.target_url` in as `PLAYWRIGHT_TEST_BASE_URL` (the docs' "On deployment" example).
`preview.config.ts` uses that variable as `baseURL` and starts no `webServer` when it is set; without it, it starts
Orderly locally as usual. Only the `@smoke` tests run against a preview; each makes its own workspace, so they are
safe on a shared deployment.

## Commands on camera

```sh
# a deployed copy (here: a second Orderly started on port 4177)
PLAYWRIGHT_TEST_BASE_URL=http://localhost:4177 npx playwright test -c course/lessons/39-04-deployment-triggered-runs-against-a-preview-url/preview.config.ts --grep @smoke
# no variable: webServer starts Orderly on 4100 as usual
npx playwright test -c course/lessons/39-04-deployment-triggered-runs-against-a-preview-url/preview.config.ts
```

Real results on 2026-12-12. With the variable (no Orderly on 4100 was started):

```text
Running 2 tests using 1 worker

  ✓  1 course/lessons/39-04-deployment-triggered-runs-against-a-preview-url/preview-smoke.spec.ts:7:1 › the app answers and says its version @smoke (22ms)
  ✓  2 course/lessons/39-04-deployment-triggered-runs-against-a-preview-url/preview-smoke.spec.ts:19:1 › a user can sign in and see the dashboard @smoke (133ms)

  2 passed (431ms)
```

Without it:

```text
  ✓  1 course/lessons/39-04-deployment-triggered-runs-against-a-preview-url/preview-smoke.spec.ts:7:1 › the app answers and says its version @smoke (25ms)
  ✓  2 course/lessons/39-04-deployment-triggered-runs-against-a-preview-url/preview-smoke.spec.ts:19:1 › a user can sign in and see the dashboard @smoke (148ms)
  ✓  3 course/lessons/39-04-deployment-triggered-runs-against-a-preview-url/preview-smoke.spec.ts:30:1 › the full order list (123ms)
  3 passed (969ms)
```

The workflow `playwright-preview.yml` was not run (no hosted preview, see VERIFY); it parses as YAML.
With the repo config: `python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (3 passed (917ms), chromium).

## Deliberate failure

None.

## VERIFY

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126783438 (2026-12-13), `.github/workflows/lesson-39-4-preview.yml` started by hand (no deployment event: no hosted preview yet). The job started a second Orderly on port 4177 as the deployed copy and set `PLAYWRIGHT_TEST_BASE_URL: http://localhost:4177`; `2 passed (807ms)` with no webServer. Log lines in `ci-run.txt`.
- Resolved: the workflow follows "On deployment" in `docs/src/ci.md` at tag v1.66.0: `on: deployment_status:`,
  `if: github.event.deployment_status.state == 'success'`, `actions/checkout@v6`, `actions/setup-node@v6` with
  `lts/*`, `npm ci`, `npx playwright install --with-deps`, and
  `PLAYWRIGHT_TEST_BASE_URL: ${{ github.event.deployment_status.target_url }}`. The docs set the variable; the
  config is what reads it. Changes: `chromium` only, `-c` the lesson config, `--grep @smoke`, the report upload.
- Resolved: the preview path was run against a second, separately started Orderly on port 4177 standing in for a
  deployed copy: no `webServer` was started and every request went to 4177 (results above).
- Open (blocking for the "Real on screen" part): a hosted Orderly preview that creates a GitHub deployment with a
  `target_url` (outline VERIFY). There is none yet; the workflow is written and parsed as YAML, never run on GitHub.
- Open: a preview needs the test endpoints on (`/api/test/workspaces`); a production-like deployment with
  `ORDERLY_TEST_API=0` would fail the sign-in test. Decide this with the hosted copy.
