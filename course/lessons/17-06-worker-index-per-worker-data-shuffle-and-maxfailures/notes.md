# 17.6 Worker index, per-worker data, `--shuffle` and `maxFailures`

- **Type:** demo
- **Code:** `worker-workspace.ts`, `per-worker.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A worker-scoped fixture (`worker-workspace.ts`) gives every worker slot its own Orderly workspace, named
`Worker <parallelIndex>`, and deletes it with `DELETE /api/test/workspace` when the worker shuts down. A test
checks the header shows that name. A second test builds an email from `testInfo.testId`, so no other test can
collide with it. A failure shows the difference between the two indexes: the restarted worker keeps
`parallelIndex` 0 but gets a new `workerIndex`. Then `--shuffle` prints a seed, the same seed repeats the order,
and `-x` (`--max-failures=1`) stops the run at the first failure.

## Commands on camera

```sh
npx playwright test per-worker.spec.ts --project=chromium
npx playwright test per-worker.spec.ts --project=chromium --workers=1 --shuffle
npx playwright test per-worker.spec.ts --project=chromium --workers=1 --shuffle 725826428
npx playwright test per-worker.spec.ts --project=chromium --workers=1 -x
```

Real results on 2026-12-12 (paths shortened):

- First command: `Running 4 tests using 4 workers`, the fixture printed `Worker 0: workerIndex 0` to
  `Worker 3: workerIndex 3`, `4 passed (1.1s)`.
- `--shuffle`: `Running 4 tests using 1 worker, shuffle seed 725826428`, order: "a customer only this test uses",
  "the orders page opens", "the customers page opens", "the header names this worker". `4 passed (1.3s)`.
- `--shuffle 725826428`: exactly the same order, `4 passed (1.3s)`. (The seed is new on every plain `--shuffle`
  run; use the one your own run prints.)
- `-x` passes when nothing fails; its output with a failure is under "Deliberate failure".
- `python3 course/tools/verify-lesson.py` on this folder on 2026-12-12: the tests passed (`4 passed (2.0s)`), then
  it printed `VERIFY FAIL lesson checker` although the checker reports no problem for this folder: the tool
  treats any checker line that contains the folder's number and the word "fail" as a failure while other folders
  have problems, and this slug contains "maxfailures". `node course/tools/check-lessons.mjs` lists no problem for
  17-06 and `npx tsc --noEmit -p .` reports nothing for it.

## Deliberate failure

Edit `per-worker.spec.ts` (do not commit it):

- old text: `    page.getByRole('heading', { name: 'Customers' }),`
- new text: `    page.getByRole('heading', { name: 'Clients' }),`

`--workers=1`, real output on 2026-12-12 (paths shortened). The worker restarts after the failure: same slot
(`Worker 0`), new `workerIndex`:

```text
Running 4 tests using 1 worker

Worker 0: workerIndex 0
  ✓  1 [chromium] › per-worker.spec.ts:8:1 › the header names this worker (113ms)
  ✓  2 [chromium] › per-worker.spec.ts:15:1 › a customer only this test uses (219ms)
  ✘  3 [chromium] › per-worker.spec.ts:26:1 › the customers page opens (5.1s)
Worker 0: workerIndex 1
  ✓  4 [chromium] › per-worker.spec.ts:33:1 › the orders page opens (118ms)
...
  1 failed
    [chromium] › per-worker.spec.ts:26:1 › the customers page opens
  3 passed (6.6s)
```

The same edit with `--workers=1 -x`:

```text
Running 4 tests using 1 worker

Worker 0: workerIndex 0
  ✓  1 [chromium] › per-worker.spec.ts:8:1 › the header names this worker (136ms)
  ✓  2 [chromium] › per-worker.spec.ts:15:1 › a customer only this test uses (259ms)
  ✘  3 [chromium] › per-worker.spec.ts:26:1 › the customers page opens (5.1s)
Testing stopped early after 1 maximum allowed failures.
...
  1 failed
    [chromium] › per-worker.spec.ts:26:1 › the customers page opens
  1 did not run
  2 passed (6.9s)
  1 error was not a part of any test, see above for details
```

## VERIFY

- Resolved: `testInfo.parallelIndex` / `workerInfo.parallelIndex` and `workerIndex`; "restarted worker keeps
  `parallelIndex`, gets new `workerIndex`" (research/01 Parallelism, https://playwright.dev/docs/test-parallel).
  The real failing run shows exactly that.
- Resolved: unique ids from `testInfo.testId` (same page, "Avoiding shared state").
- Resolved: `--shuffle [seed]`, `--max-failures <N>` and `-x` ("Stop after the first failure") are in
  `npx playwright test --help` of 1.66.0. The shuffle summary line prints the seed.
- Resolved: worker fixture syntax `[async ({ playwright }, use, workerInfo) => ..., { scope: 'worker' }]`
  (research/01 Fixtures and Authentication, the per-worker account example). Workspace name and deletion use
  Orderly's `POST /api/test/workspaces` (optional body `{ "name": ... }`) and `DELETE /api/test/workspace` with a
  bearer token (app/README.md); the header test id `workspace-name` is in app/web/TESTIDS.md.
- Open: the `-x` run ends with "1 error was not a part of any test, see above for details" and prints no detail
  for it. Most likely the worker was stopped while the worker fixture was tearing down. Look at it once in the HTML
  report before filming, and either explain it or cut that line from the narration.
- Open: worker start order differs between runs; narrate the pattern, not the numbers.
