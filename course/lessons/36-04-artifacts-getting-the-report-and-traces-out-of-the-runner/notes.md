# 36.4 Artifacts: getting the report and traces out of the runner

- **Type:** demo
- **Code:** `playwright.yml`, `artifacts.config.ts`, `customers-table.spec.ts`, `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The runner is deleted when the job ends, so the last step of `playwright.yml` uploads `playwright-report/` as the
`playwright-report` artifact. It carries `if: ${{ !cancelled() }}` because a plain step is skipped when an earlier
step failed, which is exactly the run you need the report from. `artifacts.config.ts` shows the two config lines
that put a trace in that report: `retries: process.env.CI ? 2 : 0` and `trace: 'on-first-retry'` (the repository's
`playwright.config.ts` has the same two lines). With a customers-table test made to fail and `CI=1`, the first
attempt fails without a trace, the first retry records one, and the HTML report carries it. The report folder is
zipped like the downloaded artifact and served with `npx playwright show-report`.

## Commands on camera

```sh
CI=1 npx playwright test -c course/lessons/36-04-artifacts-getting-the-report-and-traces-out-of-the-runner/artifacts.config.ts
npx playwright show-report report.zip
```

Real result of the first command on 2026-12-12 (green, so no retry and no trace):

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/customers-table.spec.ts:4:1 › the customers table shows its first page (129ms)

  1 passed (784ms)
```

`report.zip` stands in for the downloaded artifact: the lesson's `playwright-report/` folder zipped with
`index.html` at the top (`cd playwright-report && zip -qr ../report.zip .`). Real output of `show-report` on it,
2026-12-12:

```text
  Serving HTML report at http://localhost:9323. Press Ctrl+C to quit.
```

`python3 course/tools/verify-lesson.py course/lessons/36-04-artifacts-getting-the-report-and-traces-out-of-the-runner` on 2026-12-12 (repository config, chromium):
`1 passed (1.5s)`, then `VERIFY PASS`.

## Deliberate failure

The customers table "lost" a customer. Edit `customers-table.spec.ts` (do not commit it), run the first command:

- old text: `    page.getByText('Showing 1 to 10 of 60 customers'),`
- new text: `    page.getByText('Showing 1 to 10 of 61 customers'),`

Real output on 2026-12-12, on a temporary copy of the spec (`broken.test.ts`), stack lines cut:

```text
Running 1 test using 1 worker

  ✘  1 [chromium] › …/broken.test.ts:4:1 › the customers table shows its first page (5.2s)
  ✘  2 [chromium] › …/broken.test.ts:4:1 › the customers table shows its first page (retry #1) (5.2s)
  ✘  3 [chromium] › …/broken.test.ts:4:1 › the customers table shows its first page (retry #2) (5.2s)

  1) [chromium] › …/broken.test.ts:4:1 › the customers table shows its first page 

    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Showing 1 to 10 of 61 customers')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
    …
    Retry #1 ───────────────────────────────────────────────────────────────────────────────────────
    …
    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results/broken-the-customers-table-shows-its-first-page-chromium-retry1/trace.zip
    …
    Retry #2 ───────────────────────────────────────────────────────────────────────────────────────
    …
  1 failed
    [chromium] › …/broken.test.ts:4:1 › the customers table shows its first page 
```

Only retry #1 has a trace. The report folder afterwards held `index.html`, `trace/` and `data/` with the trace zip,
which is what the artifact carries.

## VERIFY

- Resolved: the upload step (`actions/upload-artifact@v5`, `if: ${{ !cancelled() }}`, `name: playwright-report`,
  `path: playwright-report/`, `retention-days: 30`) is copied from the docs source of
  https://playwright.dev/docs/ci-intro, read 2026-12-12. The same page: a downloaded report needs a web server,
  `npx playwright show-report name-of-my-extracted-playwright-report`, then the trace icon.
- Resolved: `npx playwright show-report playwright-report.zip` (zip with `index.html` at the top level) is on
  https://playwright.dev/docs/test-reporters (research/01, Reporters); used on a real zip above.
- Resolved: `trace: 'on-first-retry'` records the first retry only; the real run shows a trace for the retry #1
  attempt and none for the first attempt.
- Open: the real Actions run page, the artifact download and the served report with the trace opened, recorded on
  the course repo. Not run here. TODO(recording).

## Real run on GitHub Actions

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126790601 (2026-12-13, `.github/workflows/lesson-36-4-artifacts.yml`, started by hand with the deliberate failure applied by `sed` in the job): failure as intended; the test fails three times (`CI` retries), the retry #1 attempt has `trace.zip`, the tests step is red and the upload step still ran; artifact `playwright-report` (816 KB on the page). Output in `ci-run.txt` / `ci-log.txt`. Downloading the artifact needs a sign-in and is not recorded. Recorded by `course/video/captures/36-04`.
