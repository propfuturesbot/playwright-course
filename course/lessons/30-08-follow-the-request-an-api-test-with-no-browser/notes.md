# 30.8 Follow the request: an API test, with no browser

- **Type:** demo
- **Code:** `api-and-ui.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The same customer created twice in one file: once with the `request` fixture (an `APIRequestContext` that sends
HTTP from Node.js, bearer token of a fresh workspace's admin, `POST /api/customers`, status 201) and once through
the form on `/customers/new` with the `page` fixture. Run with `DEBUG=pw:browser,pw:api`, the API test prints only
`apiRequest` and `apiRequestContext.post` calls and no `pw:browser` line at all: no browser is launched, because the
`browser` and `page` fixtures are never asked for. The UI test prints `<launching>` and `<launched> pid=...` first.
In the report the API test takes 44 ms against 208 ms for the UI test.

## Commands on camera

`python3 course/tools/verify-lesson.py` on the Mac, 2026-12-12: `2 passed` on chromium, then VERIFY PASS (checker and typecheck clean).

```sh
DEBUG=pw:browser,pw:api npx playwright test course/lessons/30-08-follow-the-request-an-api-test-with-no-browser --project=chromium -g "API:"
DEBUG=pw:browser npx playwright test course/lessons/30-08-follow-the-request-an-api-test-with-no-browser --project=chromium -g "UI:"
npx playwright test course/lessons/30-08-follow-the-request-an-api-test-with-no-browser --project=chromium
npx playwright show-report
```

Real results on 2026-12-12 (`--reporter=list`). Port 4100 on the build machine was held by a recording session, so
the runs were made in the Linux image `mcr.microsoft.com/playwright:v1.66.0-noble` on a copy of the repo with its
own port 4100.

First command (response headers shortened, token replaced):

```text
Running 1 test using 1 worker

  pw:api => apiRequest.newContext started +0ms
  pw:api <= apiRequest.newContext succeeded +1ms
  pw:api => apiRequestContext.post started +1ms
  pw:api → POST http://localhost:4100/api/test/workspaces +2ms
  ...
  pw:api ← 201 Created +32ms
  ...
  pw:api <= apiRequestContext.post succeeded +0ms
  pw:api => apiRequestContext.post started +1ms
  pw:api → POST http://localhost:4100/api/customers +0ms
  ...
  pw:api   Authorization: Bearer <token> +0ms
  pw:api   content-type: application/json +0ms
  pw:api ← 201 Created +3ms
  ...
  pw:api   location: /api/customers/cus_061 +0ms
  ...
  pw:api <= apiRequestContext.post succeeded +0ms
  ✓  1 [chromium] › api-and-ui.spec.ts:5:1 › API: create a customer, no browser (44ms)

  1 passed (633ms)
```

No `pw:browser` line appears. Second command: `pw:browser <launching> .../chrome-headless-shell ...`,
`<launched> pid=163`, the test `(208ms)`, then `<gracefully close start>` and `<process did exit: exitCode=0`,
`1 passed (834ms)`. The Linux container also printed Chromium's own dbus warnings; on the Mac they differ.

Third command (the one `verify-lesson.py` runs): `2 passed (838ms)`, API test 44 ms, UI test 207 ms. Lesson checker
and `tsc --noEmit`: no problem in this folder. The report and `/api/docs` were not opened here.
TODO(recording): the report with the two durations, Orderly `/api/docs` at `POST /api/customers`, and a process
listing (Activity Monitor or `ps`) during the API run showing no browser process.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): with only `request`, no browser starts. Shown by the real `DEBUG=pw:browser` run above
  (no `pw:browser` line for the API test, launch lines for the UI test). research/01 says non-auto fixtures are
  lazy and the API testing page says requests are sent from Node.js.
- Resolved: `POST /api/customers` needs `name` and `email`, answers 201 with `Location` (app
  `server/CONTRACT-NOTES.md`); bearer tokens work on every endpoint (app README). The UI labels "Name", "Email",
  button "Save" and the heading with the customer's name come from the running app (same as lesson 12.1).
- Open: whether API calls pass through the same client/server channel as browser calls was not read in the
  microsoft/playwright source. The `pw:api` log only shows that both go through the Playwright API layer; say no
  more than that.
- Open: the process listing is to be captured on the Mac at recording time.
