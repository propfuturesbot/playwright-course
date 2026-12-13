# 31.7 Lab 3: a network failure, a time-dependent test and a data collision

- **Type:** demo
- **Code:** `network-failure.spec.ts`, `due-date.spec.ts`, `customer-notes.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three failures that look random but are not locator problems, each named from the trace. A network failure: the
customers table stays empty because `/api/customers` answered 500 (Orderly's `orderly.fail` switch left on); the
Network panel shows it and the page shows the alert "Customers failed to load". A date-dependent test: ORD-1033 is
"Due in 3 days" only on the seed day, so the check is made stable with `page.clock.setFixedTime()`. A data
collision: two parallel tests edit the same customer in the shared demo workspace and Orderly refuses the second
save ("Someone else changed this customer"); a workspace per test fixes it. The committed files are the fixed
versions, plus one test that uses the fault switch on purpose and asserts what the page shows.

## Commands on camera

```sh
npx playwright test network-failure.spec.ts due-date.spec.ts customer-notes.spec.ts --repeat-each 5
```

Real results on 2026-12-12:

- `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `5 passed (1.2s)`; the lesson checker reports
  no problem for this folder and the typecheck is clean. The tool still printed `VERIFY FAIL lesson checker`: it
  flags any checker line that contains this folder's prefix and the word "fail", and this lecture's required slug
  contains "failure" while the checker exits 1 for other lessons' problems (31 problems, none in this folder). It
  will print PASS once the other lessons are clean.
- `--repeat-each 5` on all three files, against a private Orderly with the repo's `webServer` settings:
  `25 passed (2.4s)` on 9 workers (the "several workers" proof).
- The traced red runs (Network panel with the 500 and the 412, the snapshot with the wrong label) were not opened
  here. TODO(recording).

## Deliberate failure

Three edits, never committed. Real runs on 2026-12-12 against a private Orderly started with the same settings as
the repo's `webServer` (in-memory, seed day 2026-01-15); scratch copies deleted afterwards.

**1. The fault switch left on** (`network-failure.spec.ts`, first test). Old text: `  await page.goto('/customers');`
(the first line of "the customers table shows customers"). New text:

```ts
  await page.goto('/customers');
  await page.evaluate(() =>
    localStorage.setItem('orderly.fail', '500'),
  );
  await page.reload();
```

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('table', { name: 'Customers' }).getByRole('rowheader', { name: 'Avery Abbot' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

The error context of the same run shows the cause on the page: `alert: "Customers failed to load: Forced failure:
the x-orderly-fail header asked for status 500."`. The table itself is still there, empty, so a check on the table
alone would have passed.

**2. No fixed clock** (`due-date.spec.ts`). Delete the line
`  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));`.

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('row', { name: /ORD-1033/ }).getByRole('cell', { name: 'Due in 3 days' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

The snapshot shows the row on the real date: `row "ORD-1033 Carmen Abbot Paid High Overdue by 328 days
$1,674.00"` (on 2026-12-12; the number grows every day).

**3. Shared data** (`customer-notes.spec.ts`). Old text (the `beforeEach`):

```ts
test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});
```

New text: the same hook signing in as the shared demo admin, `admin@orderly.test` / `orderly123`. With
`--repeat-each 5` (10 tests on 9 workers): 3 passed, 7 failed:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('heading', { name: 'Avery Abbot' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

Each failed test's snapshot is still on the edit form with `alert: Someone else changed this customer. Reload the
page to see the latest version, then try again.` Orderly's customer update answers 412 when the `If-Match` version
is stale (`app/server/src/routes/customers.ts`, `http.ts`).

## VERIFY

- Resolved: `page.clock.setFixedTime(date)` fixes `Date.now()` / `new Date()` and is the recommended approach
  (https://playwright.dev/docs/clock; research/01, Clock).
- Resolved: `page.waitForResponse()` with a glob and `response.status()` (research/01, Network).
- Resolved from the app: switch `orderly.fail` (app README, "Delay and fault switches"); alert text "Customers
  failed to load: Forced failure: ..."; button "Try again"; ORD-1033 is "Due in 3 days" on 2026-01-15 (orders list
  with the clock fixed); the edit form's textbox "Notes" and button "Save"; tab panel "Overview"; the 412 message
  "Someone else changed this customer. ..." from `CustomerForm.tsx`.
- Open: the 412 itself in the trace Network panel, and the 500 there, are captured at recording (the red runs
  above were not traced).
- Open (deviation): the outline mentions Orderly's buggy build; this lesson predates it (built 2026-12-13). Every failure
  here is produced by a test-side mistake against the real app. The outline says "two workers editing the same customer"; the real
  red run shows Orderly's own conflict check catching it (412), not silently mixed data.
