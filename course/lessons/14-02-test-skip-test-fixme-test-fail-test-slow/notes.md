# 14.2 `test.skip`, `test.fixme`, `test.fail`, `test.slow`

- **Type:** demo
- **Code:** `annotations.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The four built-in annotations on Orderly's tasks board and dashboard, each with its reason. A group-level
`test.skip(callback, description)` skips the whole board block on WebKit; `test.fixme(isMobile, ...)` inside
`beforeEach` stops before the hook does any work on a mobile device; a conditional `test.skip(browserName === ...)`
inside one test; `test.fail()` on the Priorities list, which the page itself says "is not saved", so a reload loses
the new order; the 1.65 description-only form `test.skip('Not implemented yet')`; and `test.slow()` on the
dashboard's sales report, which takes about 3 seconds. Nothing is commented out: every test stays in the report.

## Commands on camera

```sh
npx playwright test annotations.spec.ts
npx playwright test annotations.spec.ts --project=chromium --project=webkit
npx playwright show-report
```

Real results on 2026-12-12: the first command `1 skipped, 3 passed (6.2s)` (the `test.fail` test prints ✘ in the
list and counts as passed, because it failed as expected). The second:

```text
Running 8 tests using 8 workers

  -  1 [webkit] › …/annotations.spec.ts:20:3 › tasks board › drag a card to Done
  -  5 [webkit] › …/annotations.spec.ts:34:3 › tasks board › priorities survive a reload
  -  7 [webkit] › …/annotations.spec.ts:51:3 › tasks board › export the board as PDF
  -  2 [chromium] › …/annotations.spec.ts:51:3 › tasks board › export the board as PDF
  ✓  8 [chromium] › …/annotations.spec.ts:20:3 › tasks board › drag a card to Done (327ms)
  ✓  3 [chromium] › …/annotations.spec.ts:56:1 › the sales report loads (3.5s)
  ✓  4 [webkit] › …/annotations.spec.ts:56:1 › the sales report loads (3.6s)
  ✘  6 [chromium] › …/annotations.spec.ts:34:3 › tasks board › priorities survive a reload (5.4s)

  4 skipped
  4 passed (6.2s)
```

The Firefox branch (`browserName === 'firefox'`) was not run here: Firefox did not launch on this machine
("Could not find profile folder"). TODO(recording): run `--project=firefox` on the recording machine.

## Deliberate failure

"A `test.fail` test that passes is a failure". Edit `annotations.spec.ts` (do not commit it), then run
`npx playwright test annotations.spec.ts -g "priorities"`:

- old text: `    await page.reload();`
- new text: `    // await page.reload();`

Real output on 2026-12-12:

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/annotations.spec.ts:34:3 › tasks board › priorities survive a reload (302ms)

  1) [chromium] › …/annotations.spec.ts:34:3 › tasks board › priorities survive a reload

    Expected to fail, but passed.

  1 failed
```

This is the signal `test.fail` gives you when the bug gets fixed: remove the annotation.

## VERIFY

- Resolved: `test.skip()` (not run), `test.fail()` (run, must fail), `test.fixme()` (not run), `test.slow()`
  ("triples the timeout"); `test.fixme(isMobile, '...')` inside `test.beforeEach`; the group callback form
  `test.skip(({ browserName }) => ..., description)` (test-annotations, research/01 lines 312-315, and the
  `test.skip` doc comment in Playwright 1.66.0 `types/test.d.ts`).
- Resolved (outline VERIFY): the description-only form. The `test.skip` doc comment of 1.66.0 lists
  "`test.skip(description)`" among the runtime forms, with the signature `skip(description: string): void`;
  release notes 1.65 (research/01 line 59).
- Resolved: page facts from the running app: lists "To do", "Done", "Priorities"; card "Call new leads"; the
  Priorities list text "Drag a row with the mouse to change the order. This list is not saved."; the dashboard
  table "Sales by category"; the report delay is 3000 ms (`ORDERLY_REPORT_DELAY_MS`, app/README.md). The outline's
  "5-second report" is 3 seconds in the built app.
- Resolved: the drag is saved on the server, so the board tests get their own workspace each.
- Open: `isMobile` is false in every project of the repo config, so the `test.fixme` line never fires on camera.
  Showing it needs a mobile project (section 16) or `test.use({ ...devices['Pixel 7'] })`.
- Open (recording): the HTML report filtered to skipped and expected-to-fail tests; Firefox run.
