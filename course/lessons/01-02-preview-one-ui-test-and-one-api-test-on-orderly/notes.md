# 1.2 Preview: one UI test and one API test on Orderly

- **Type:** demo
- **Code:** `find-customer.spec.ts`, `create-customer.api.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The two doors into the same shop, side by side. `find-customer.spec.ts` is a UI test: it opens the Orderly
customers page in a browser, types "Avery Abbot" into the "Search customers" box and checks that the
"Customers" table shows that one customer. `create-customer.api.spec.ts` is an API test: no page opens, the
built-in `request` fixture creates a customer with `POST /api/customers` in a fresh workspace and reads it back
with `GET /api/customers/:id`. This is a preview: the code is read top to bottom, not explained line by line.

## Commands on camera

```sh
npx playwright test course/lessons/01-02-preview-one-ui-test-and-one-api-test-on-orderly --headed
npx playwright test course/lessons/01-02-preview-one-ui-test-and-one-api-test-on-orderly
npx playwright show-report
```

Real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`, which runs the second command with
`--project=chromium --reporter=list`):

```text
Running 2 tests using 2 workers

  ✓  2 [chromium] › course/lessons/01-02-preview-one-ui-test-and-one-api-test-on-orderly/create-customer.api.spec.ts:6:1 › create a customer through the API (45ms)
  ✓  1 [chromium] › course/lessons/01-02-preview-one-ui-test-and-one-api-test-on-orderly/find-customer.spec.ts:5:1 › find a customer in the table (923ms)

  2 passed (1.7s)

VERIFY PASS
```

The timings show the point of the lecture: the API test took 45 ms, the UI test almost a second.
TODO(recording): the `--headed` run and the HTML report with both tests green (they need a person at the screen).

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY "Orderly does not exist yet"): Orderly exists; both files run green against it on
  2026-12-12 (output above).
- Resolved: `request` is the built-in fixture of type APIRequestContext, "isolated per test" (research
  01, built-in fixtures table); `expect(response).toBeOK()` is in the auto-retrying assertions list;
  `toMatchObject()` in the non-retrying list.
- Resolved: names from the running app (accessibility snapshot, 2026-12-12): searchbox "Search customers",
  table "Customers", row header link "Avery Abbot" (`cus_001`). The search "Avery Abbot" matches exactly one
  customer (`GET /api/customers?q=Avery%20Abbot` answered `total: 1`); "Abbot" alone matches five.
- Resolved: `POST /api/customers` needs `name` and `email` and answers 201 (app/server/CONTRACT-NOTES.md);
  the API test creates its own workspace (`POST /api/test/workspaces` through `_shared/workspace.ts`), so it
  never changes the shared "Demo Company" data that the UI test reads.
- Open: the outline calls these "the two finished test files from the repo". The course framework does not
  exist yet, so these are plain lesson files. When the framework is built, decide whether the preview shows
  the framework's versions instead, and re-record from those.
