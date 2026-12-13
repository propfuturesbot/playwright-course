# 30.9 Where traces, videos, screenshots and reports come from

- **Type:** demo
- **Code:** `save-customer.spec.ts`, `artifact-reporter.ts`, `artifacts.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Who makes which file. `save-customer.spec.ts` turns on `trace: 'retain-on-failure'`, `video: 'retain-on-failure'`
and `screenshot: 'only-on-failure'` and saves a customer on Orderly. Its first attempt meets Orderly's fault switch
(a planted failure, marked in the code), so the save fails and the worker writes `trace.zip`, `video.webm` and
`test-failed-1.png` into the output folder; the retry passes and keeps nothing. `artifact-reporter.ts` is a tiny
reporter with `onBegin`, `onTestEnd` and `onEnd`: it prints its own process id and every attachment path. The test
prints the worker's process id, so the run itself shows that the files come from the worker and the reporter runs
in a different process (the runner). The HTML report is written at the end of the run into `playwright-report`.

## Commands on camera

```sh
npx playwright test -c course/lessons/30-09-where-traces-videos-screenshots-and-reports-come-from/artifacts.config.ts
npx playwright show-report
```

Real results on 2026-12-12 (fresh Orderly on port 4100, under the port lock). The camera command ended
`1 flaky`, `run ended: passed`, exit 0, and wrote `playwright-report` (`index.html`, `data`, `trace`). The same
config with the list output swapped for the line reporter, to read the reporter's lines:

```text
Running 1 test using 1 worker
reporter in runner process 48881
test in worker process 48913
save a customer, attempt 1: failed
  screenshot: test-results/save-customer-save-a-customer-chromium/test-failed-1.png
  video: test-results/save-customer-save-a-customer-chromium/video.webm
  error-context: test-results/save-customer-save-a-customer-chromium/error-context.md
  trace: test-results/save-customer-save-a-customer-chromium/trace.zip
test in worker process 49052
save a customer, attempt 2: passed
    Error: expect(locator).toContainText(expected) failed
    Locator: getByRole('status', { name: 'Notifications' })
    Expected substring: "Customer saved"
    Received string:    ""
  1 flaky
run ended: passed
```

Two worker process ids (the failed attempt's worker was replaced) and a third id for the reporter. The retry
kept no files.

The spec with the repo config, through `course/tools/verify-lesson.py` on 2026-12-12: `1 flaky`, VERIFY PASS.
TODO(recording): the report opened with `npx playwright show-report`.

## Deliberate failure

None beyond the planted first-attempt failure, which is committed on purpose (the run ends `1 flaky`, exit 0).
To see a red run, delete the line `test.describe.configure({ retries: 1 });`: the first attempt fails and the run
fails, with the same three files kept.

## VERIFY

- Resolved: video modes and "Videos are saved upon browser context closure at the end of a test." read on
  https://playwright.dev/docs/videos on 2026-12-12. `screenshot` modes `'off'`, `'on'`, `'only-on-failure'`,
  `'on-first-failure'` and the `trace` modes read on https://playwright.dev/docs/api/class-testoptions the same day.
- Resolved: reporter API (`Reporter` from `@playwright/test/reporter`, `onBegin`, `onTestEnd(test, result)`,
  `onEnd(result)`, `reporter: './my-reporter.ts'`) from research/01 (Reporters). `result.attachments`, `result.retry`
  and `result.status` type-check against the installed 1.66.0 types.
- Resolved (outline VERIFY, by a real run, not by source): the test and the reporter print different process ids,
  so reporters run outside the worker; the worker that ran the failing attempt is the one whose output folder holds
  the trace, video and screenshot. The exact process that records the trace inside the worker (test runner code or
  the browser side) was not read in the microsoft/playwright source: do not claim more than "the worker's run
  writes them".
- Resolved: `outputDir` and the HTML reporter `outputFolder` point at the repository's `test-results` and
  `playwright-report`, both in `.gitignore`.
- Open: TODO(recording) the headed browser at the failing step, and the HTML report's attachments for the failed
  attempt.
