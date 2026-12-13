# 1.3 Preview: the CI run and the trace

- **Type:** demo
- **Code:** `checkout.spec.ts`, `ci.config.ts`, `.github/workflows/lesson-1-3-ci-trace.yml`
- **Playwright:** 1.66.0

## What it demonstrates

A real red run on GitHub Actions and the trace that explains it. `checkout.spec.ts` places an order the way a
person does (customer Avery Abbot, three "Notebook A5 ($4.50)") and checks that the saved order's page says
`$13.50`. `ci.config.ts` has the repository's CI settings (`retries: process.env.CI ? 2 : 0`,
`trace: 'on-first-retry'`, a `webServer` that starts Orderly with `npm start`) and points the tests at Orderly's
buggy build (`extraHTTPHeaders: { 'x-orderly-build': 'buggy' }`, app/README.md "The buggy build": the same app
with planted defects). The workflow `lesson-1-3-ci-trace.yml` runs only by hand (`workflow_dispatch`), runs the
config, and uploads `playwright-report` with `if: ${{ !cancelled() }}`.

On the normal build the test passes (the repository's main run includes it). On the buggy build the saved order
says `$4.50`: the run fails, is retried twice, and the first retry records a trace. In the trace, the
`POST /api/orders` response shows the line total the server saved.

## Commands on camera

```sh
gh workflow run lesson-1-3-ci-trace.yml
gh run view 49148466583 --log
gh run download 49148466583
npx playwright show-report course/video/captures/01-03/playwright-report.zip
```

Real results on 2026-12-13:

- Run 49148297119 (first version of the test): **success**, `1 passed`. The test checked the total right after
  clicking "Place order", so it read the form's own total before the saved order's page loaded. Fixed by waiting
  for the `Order ORD-...` heading first (commit "1.3: wait for the saved order's page...").
- Run 49148466583: **failure**, job `test` (151189575661), step "Run Playwright tests": `✘ 1`, `✘ 2 ... (retry
  #1)`, `✘ 3 ... (retry #2)`, `Expected: "$13.50"`, `Received: "$4.50"`, `attachment #2: trace (application/zip)`
  on retry #1, `1 failed`; the upload step ran and the run lists the `playwright-report` artifact (1.01 MB).
  Excerpt: course/video/captures/01-03/run-49148466583.txt. The artifact, downloaded with `gh run download`, is
  course/video/captures/01-03/playwright-report.zip.
- `npx playwright test course/lessons/01-03-preview-the-ci-run-and-the-trace` against the normal build:
  `1 passed`.

## Deliberate failure

None in the code. The red run comes from the buggy build's real defect; the test is unchanged between the green
and the red runs.

## VERIFY

- Resolved: `trace: 'on-first-retry'` records a trace on the first retry, and the CI page recommends traces over
  videos and screenshots for CI failures (research/01, best practices and CI pages). A downloaded report is viewed
  with `npx playwright show-report`, which also accepts a `.zip` (research/01, CI page and release notes).
- Resolved (outline VERIFY "a real red run, run ID logged"): run 49148466583, also in this file.
- Not shown: the outline planned the failure on a push to the course repo; the lesson workflow is started by hand
  so the repository's own CI stays green.
