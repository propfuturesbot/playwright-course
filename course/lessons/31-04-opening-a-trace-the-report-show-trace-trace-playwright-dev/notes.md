# 31.4 Opening a trace: the report, `show-trace`, trace.playwright.dev

- **Type:** demo
- **Code:** `failed-run.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Where a trace file comes from and three ways to open it. `failed-run.spec.ts` keeps the trace of a failed attempt
(`trace: 'retain-on-failure'`, one retry, first attempt planted to fail on Orderly's fault switch), the way a CI
run leaves a `trace.zip`. The lecture opens that file from the HTML report's trace icon, with
`npx playwright show-trace`, and by dropping it on https://trace.playwright.dev. It also shows why a trace is
sensitive: the sign-in request and its body (the password) are inside the zip.

## Commands on camera

```sh
npx playwright test course/lessons/31-04-opening-a-trace-the-report-show-trace-trace-playwright-dev --project=chromium
npx playwright show-report
npx playwright show-trace test-results/<test folder>/trace.zip
```

Real result through `course/tools/verify-lesson.py` on 2026-12-12 (fresh Orderly on port 4100):

`1 flaky`, VERIFY PASS. The failed attempt's folder held `trace.zip`.

`npx playwright show-trace --help` on 1.66.0, 2026-12-12:

```text
Usage: npx playwright show-trace [options] [trace]

show trace viewer

Options:
  -b, --browser <browserType>  browser to use, one of cr, chromium, ff, firefox,
                               wk, webkit (default: "chromium")
  -h, --host <host>            Host to serve trace on; specifying this option
                               opens trace in a browser tab
  -p, --port <port>            Port to serve trace on, 0 for any free port;
                               specifying this option opens trace in a browser
                               tab
  --stdin                      Accept trace URLs over stdin to update the viewer
  --help                       display help for command
```

The report and the viewer open windows and wait for a person; they were not opened here.
TODO(recording): the trace icon in the report, `show-trace` on the zip, and trace.playwright.dev with the file
dropped in.

What is inside the zip, checked on 2026-12-12 by unzipping a trace from the same test (scratch Orderly on another
port): `0-trace.network` lists `POST /api/auth/login 200` and `GET /api/customers?... 503`, and a file in
`resources/` holds the request body `{"email":"viewer@orderly.test","password":"orderly123"}`. These are public test
credentials; with real ones the trace would carry a real password, so share traces only where the account may be
seen.

## Deliberate failure

None beyond the planted first attempt, which is committed on purpose (the run ends `1 flaky`, exit 0).

## VERIFY

- Resolved: `npx playwright show-trace path/to/trace.zip`, trace.playwright.dev ("Trace Viewer loads the trace
  entirely in your browser and does not transmit any data externally") and "open the HTML report and click on the
  trace icon" read on https://playwright.dev/docs/trace-viewer on 2026-12-12. `show-trace` options from the real
  `--help` above.
- Resolved: `trace: 'retain-on-failure'` keeps the trace of the failed attempt only (table on
  https://playwright.dev/docs/test-use-options; same result in 31.2's runs).
- Open: the outline's real example is a `trace.zip` downloaded from a failed Orderly CI run. This repo has no CI run
  to download from yet; until it does, the lecture uses the local failed attempt. TODO(recording): the CI artifact
  page and its download once the course repo's GitHub Actions workflow exists.
- Open: https://playwright.dev/docs/trace-viewer-intro (outline Docs) was not re-read for this lecture.
