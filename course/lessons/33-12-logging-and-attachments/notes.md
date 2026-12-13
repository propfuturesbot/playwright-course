# 33.12 Logging and attachments

- **Type:** demo
- **Code:** `api-client.ts`, `fixtures.ts`, `attachments.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Evidence that stays with its test instead of `console.log` lines lost in a parallel run. The API client keeps a log
of its calls and attaches the request and body of every refused response with `test.info().attach()`. An automatic
fixture attaches that call log only when the test did not end as expected (`testInfo.status !==
testInfo.expectedStatus`). The download test attaches the exported customers CSV with `testInfo.attach(name,
{ path })`, and `test.step` names the parts of each test in the report.

## Commands on camera

```sh
npx playwright test course/lessons/33-12-logging-and-attachments --project=chromium
npx playwright show-report
```

Real result of the first command on 2026-12-12: `2 passed (1.0s)` ("a refused customer leaves its evidence",
"the exported CSV goes into the report"). The report was not opened here. TODO(recording): the report's
Attachments section (`POST /api/customers 422`, `customers.csv`).

## Deliberate failure

Make the API test fail to see the call log attached. Edit `attachments.spec.ts` (do not commit it), then run it
with `-g "refused"`:

- old text: `  expect(status).toBe(422);`
- new text: `  expect(status).toBe(201);`

Real output on 2026-12-12, on a temporary copy, after 119 ms:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 201
    Received: 422

    > 16 |   expect(status).toBe(201);
         |                  ^
```

In the report this failed test then carries two attachments: `POST /api/customers 422` (request and response
body, attached by the client) and `api-calls.json` (attached by the automatic fixture, only because the test
failed). Open: check those two in the report when recording; the list reporter does not print them.

## VERIFY

- Resolved: `testInfo.attach(name, { body, contentType })` and `{ path }`, `testInfo.outputPath()`, automatic
  fixtures with `{ auto: true }` and the `testInfo.status !== testInfo.expectedStatus` check (research/01, Fixtures
  and Accessibility testing; https://playwright.dev/docs/test-fixtures automatic fixtures example);
  `test.step` returning a value (https://playwright.dev/docs/api/class-test).
- Resolved: Orderly's Export CSV button on `/customers` downloads `customers.csv` with a header and 60 rows, CRLF
  line ends (`app/server/CONTRACT-NOTES.md`, lesson 11.5).
- Open: the attachments inside the trace were not looked at (the repo config records a trace only on first retry);
  run with `--trace on` for that shot.
