# 54.8 Live-coding practice and how to talk about your framework

- **Type:** interview
- **Code:** `live.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Live task 1 from the outline, written in the routine's small steps. The task and its restatement are comments at
the top. Step 1, the smallest pass: sign in, open `/customers`, click the Name sort button, and assert the Name
column header's `aria-sort` is `descending` (Name is the default ascending sort, so one click flips it). Step 2,
improve: read the row headers the user sees and poll until they equal a descending sorted copy (and there is more
than one), then log the first three names.

## Commands on camera

```sh
npx playwright test course/lessons/54-08-live-coding-practice-and-how-to-talk-about-your-framework
```

Real result:

```text
Running 1 test using 1 worker
first rows: Jonas Lowry, Jonas Jessop, Jonas Holloway
  ✓  1 [chromium] › live.spec.ts:6:1 › sorting customers by name (1.4s)
  1 passed (1.7s)
```

Run on 2026-12-13 on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time. Earlier the same day the tests also passed with `npx playwright test <folder> --project=chromium --workers=1` against port 4100.

## Deliberate failure

None.

## VERIFY

- Resolved: the customers page sorts by name by default and toggles on the Name button
  (`app/web/src/pages/Customers.tsx`), confirmed by the run.
- Open: live tasks 2 to 4 (fixed wait, order API with 422, rates mock) and the framework tour are in the film only.
