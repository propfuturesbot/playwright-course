# 17.4 `test.describe.configure` modes, and why serial is not recommended

- **Type:** demo
- **Code:** `serial-chain.spec.ts`, `independent.spec.ts`, `in-order.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The three modes of `test.describe.configure`. `serial-chain.spec.ts` is the customer create, edit, delete chain in
`mode: 'serial'`: one page made in `beforeAll` (the pattern the Retries guide shows), three tests that only work in
this order. When the middle test fails, the last one does not run. `independent.spec.ts` has the same three checks
in `mode: 'parallel'`, each with its own fresh workspace and its own customer (created through
`POST /api/customers`), so any order and any worker works. `in-order.spec.ts` uses `mode: 'default'`, the way to
opt one file out of `fullyParallel: true` (which the course config sets): its two tests run in order in one worker.

## Commands on camera

```sh
npx playwright test course/lessons/17-04-test-describe-configure-modes-and-why-serial-is-not-recommended
npx playwright test serial-chain.spec.ts --project=chromium
```

Real results on 2026-12-12 with the course config: `Running 8 tests using 5 workers` ... `8 passed (3.0s)`; both
tests of `in-order.spec.ts` printed `in worker 0`. `python3 course/tools/verify-lesson.py` on this folder:
`VERIFY PASS`.

TODO(recording): the HTML report of the failing serial run (the skipped follower) next to the all-green independent
run.

## Deliberate failure

The middle test of the serial chain fails. Edit `serial-chain.spec.ts` (do not commit it):

- old text: `  await expect(page.getByText('Cedar Row Ltd')).toBeVisible();`
- new text: `  await expect(page.getByText('Cedar Row Limited')).toBeVisible();`

Then `npx playwright test serial-chain.spec.ts --project=chromium`. Real output on 2026-12-12 (paths shortened):

```text
Running 3 tests using 1 worker

  ✓  1 [chromium] › serial-chain.spec.ts:22:1 › create a customer (183ms)
  ✘  2 [chromium] › serial-chain.spec.ts:34:1 › edit the customer (5.9s)
  -  3 [chromium] › serial-chain.spec.ts:48:1 › delete the customer

  1) [chromium] › serial-chain.spec.ts:34:1 › edit the customer

    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Cedar Row Limited')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
...
  1 failed
    [chromium] › serial-chain.spec.ts:34:1 › edit the customer
  1 did not run
  1 passed (7.0s)
```

The same edit in `independent.spec.ts` fails only "edit a customer"; create and delete still pass.

## VERIFY

- Resolved: `test.describe.configure({ mode: 'serial' })`: "on failure subsequent tests are skipped; group retried
  together", and "Using serial is not recommended" (research/01 Parallelism and Retries,
  https://playwright.dev/docs/test-parallel). `mode: 'default'` opts out of fully parallel; `mode: 'parallel'`
  runs the tests of a group in parallel. The `configure` options in the 1.66 typings are
  `mode?: 'default' | 'parallel' | 'serial', retries?, timeout?, lock?`.
- Resolved: the single page in `beforeAll` with `browser.newPage()` and `page.close()` in `afterAll` is the
  Retries guide's own pattern for serial mode. `browser.newPage()` picked up the config's `baseURL` (relative
  `page.goto('/customers/new')` worked in the real run).
- Resolved: names from the running app: form labels "Name", "Email", "Company", button "Save", heading with the
  customer name, row menu "Actions for <name>" with menu items "Edit" and "Delete", dialog "Delete <name>?" with
  button "Delete", search box "Search customers", empty text "No customers match your filters.". A new customer
  is not on the first page of 61, so the tests search for it first.
- Resolved: the report calls the follower "did not run" in the list reporter; narrate it as skipped (the docs'
  word) and show both words.
