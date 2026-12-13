# 38.8 Lab: fix four red runs end to end

- **Type:** demo
- **Code:** `lab.config.ts`, `locator.red.ts`, `collision.red.ts`, `environment.config.ts`, `fixed.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The triage loop (bucket, trace, cause, fix, proof) on real red runs. Three of the four planned runs exist here.
Run 1, test bug: `locator.red.ts` asks for a link "Export CSV", but Orderly's Export CSV is a button; the click
waits until the 30-second test timeout, on the first try and on the retry. Run 2, test bug in the data:
`collision.red.ts` runs two tests at once that create the same customer in the shared demo workspace; one gets 409,
and its retry gets 409 again, so a retry is not a fix. Run 3, environment: `environment.config.ts` points
`webServer.url` at `/api/healthz`, which does not exist, so the run stops before any test with "Timed out waiting
15000ms from config.webServer." `fixed.spec.ts` holds both test fixes (the button role, a fresh workspace per
test) and is green. Run 4, the planted app defect, is not built yet (see VERIFY).

## Commands on camera

```sh
npx playwright test -c course/lessons/38-08-lab-fix-four-red-runs-end-to-end/lab.config.ts
npx playwright show-report
npx playwright test -c course/lessons/38-08-lab-fix-four-red-runs-end-to-end/environment.config.ts
npx playwright test course/lessons/38-08-lab-fix-four-red-runs-end-to-end/fixed.spec.ts
```

Real results on 2026-12-12 (macOS, fresh Orderly each run).

`lab.config.ts`, exit 1:

```text
Running 3 tests using 3 workers
  ✓  1 …/collision.red.ts:9:3 › first test adds Lena (83ms)
  ✘  3 …/collision.red.ts:9:3 › second test adds Lena (96ms)
  ✘  4 …/collision.red.ts:9:3 › second test adds Lena (retry #1) (89ms)
  ✘  2 …/locator.red.ts:5:1 › export the customers (30.0s)
  ✘  5 …/locator.red.ts:5:1 › export the customers (retry #1) (30.0s)

  collision.red.ts  Expected: 201
                    Received: 409
  locator.red.ts    Error: locator.click: Test timeout of 30000ms exceeded.
                    Call log:
                      - waiting for getByRole('link', { name: 'Export CSV' })
  2 failed
  1 passed (1.0m)
```

(Error blocks shortened to their key lines. Which of the two collision tests loses differs from run to run.)

`environment.config.ts`, exit 1, the whole output:

```text
Error: Timed out waiting 15000ms from config.webServer.
```

`fixed.spec.ts` (repo config, chromium), exit 0:

```text
  ✓  3 [chromium] › …/fixed.spec.ts:21:3 › second test adds Lena (137ms)
  ✓  2 [chromium] › …/fixed.spec.ts:21:3 › first test adds Lena (138ms)
  ✓  1 [chromium] › …/fixed.spec.ts:8:1 › export the customers (228ms)
  3 passed (991ms)
```

`verify-lesson.py` on 2026-12-12: `3 passed (975ms)`, then `VERIFY PASS`.

Buckets, as each note in the lab says: run 1 test bug (the page is right, the locator is wrong); run 2 test bug
(shared data, the app answered correctly with 409); run 3 environment (the app never became reachable at the
address the runner waits for; no test ran). `--last-failed` is taught in 38.3; here the fixes live in
`fixed.spec.ts`, so the proof is that file's green run.

## Deliberate failure

None. The red tests and the broken environment are committed files of their own (`*.red.ts`,
`environment.config.ts`), never run by the repo config.

## VERIFY

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126842090 (2026-12-13), `.github/workflows/lesson-38-8-lab.yml` started by hand: job `red-runs-1-and-2` failed (collision 409 on try and retry, Export CSV link timeout twice; `2 failed, 1 passed (1.0m)`), job `red-run-3` failed (`Timed out waiting 15000ms from config.webServer.`), job `green-proof` passed (`3 passed (2.3s)`). Log lines in `ci-run.txt`. Run 4 (planted app bug) still not built.
- Resolved: `webServer.url` and `webServer.timeout` (research/01 Web server); the real error text above.
- Resolved: "Export CSV" is a `button` on `/customers` (accessibility snapshot, 2026-12-12); 409 for a duplicate
  email (`app/SPEC.md` and the real run); `POST /api/test/workspaces` gives each test its own workspace
  (`app/README.md`, `_shared/workspace.ts`).
- Resolved: retries do not turn a data collision green; the real run failed on the retry with the same 409.
- NOT DONE, run 4 (planted defect from the buggy build): Orderly has no buggy build yet (`?build=buggy` is listed
  under "Later slices" in `app/SPEC.md`). Without it there is no honest app bug to report. Build it in the app, then
  add a red file whose correct outcome is a bug report, not a test change.
- Open (outline VERIFY): the four runs must exist as real red runs on the course repo's GitHub Actions page, with run
  IDs logged in `docs/VERIFIED.md`; that needs a branch, a push and a person.
- Open: `show-report` and the traces wait for a person. TODO(recording).
