# 38.5 Passes locally, fails in CI (1): timing, data, parallelism

- **Type:** demo
- **Code:** `timing.red.ts`, `data.red.ts`, `parallel.red.ts`, `ci-like.config.ts`, `fixtures.ts`, `after.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three "before" tests, each red for a different reason, and their fixes. Timing: `timing.red.ts` reads the report
badge once while the slow sales report is still loading; the fix is a web-first assertion that retries. Data:
`data.red.ts` assumes the 60 seeded customers in the shared demo workspace after another test already added one;
the fix is `fixtures.ts`, which gives every worker its own workspace and calls `POST /api/test/reset` before every
test. Parallelism: `parallel.red.ts` runs two tests at once that create the same customer, and the second gets
409; the fix gives each test its own email (and its own workspace, through the same fixture). The red files use the
`.red.ts` suffix so only `ci-like.config.ts` runs them, with 2 workers like a small runner.

## Commands on camera

```sh
npx playwright test -c course/lessons/38-05-passes-locally-fails-in-ci-1-timing-data-parallelism/ci-like.config.ts --workers=2
npx playwright show-trace test-results/data.red.ts-the-list-counts-the-seed/trace.zip
npx playwright test course/lessons/38-05-passes-locally-fails-in-ci-1-timing-data-parallelism/after.spec.ts --workers=2
```

Real result of the red run on 2026-12-12 (macOS, fresh Orderly), exit code 1:

```text
Running 5 tests using 2 workers
  ✓  2 …/parallel.red.ts:9:3 › first worker creates Mira (89ms)
  ✓  1 …/data.red.ts:13:1 › add a customer (90ms)
  ✘  3 …/parallel.red.ts:9:3 › second worker creates Mira (82ms)
  ✘  5 …/timing.red.ts:6:1 › the sales report is ready (145ms)
  ✘  4 …/data.red.ts:20:1 › the list counts the seed (5.1s)

  data.red.ts      Locator: getByText('Showing 1 to 10 of 60 customers')
                   Error: element(s) not found
  parallel.red.ts  Expected: 201
                   Received: 409
  timing.red.ts    Expected: "Report status: Ready"
                   Received: "Report status: Running"
  3 failed
  2 passed (5.9s)
```

(The three error blocks are shortened to their key lines; the run printed each in full with a `trace.zip` path,
because the config keeps traces of failures with `retain-on-failure`.)

Real result of the fixed file on 2026-12-12 (repo config, chromium, `--workers=2`), exit code 0:

```text
  ✓  2 [chromium] › …/after.spec.ts:15:1 › the list counts the seed (130ms)
  ✓  3 [chromium] › …/after.spec.ts:24:3 › first worker creates a customer (58ms)
  ✓  4 [chromium] › …/after.spec.ts:24:3 › second worker creates a customer (57ms)
  ✓  1 [chromium] › …/after.spec.ts:6:1 › the sales report is ready (4.4s)
  4 passed (5.2s)
```

`verify-lesson.py` on 2026-12-12: `4 passed (5.3s)`, then `VERIFY PASS`.

`show-trace` waits for a person: not run here. TODO(recording): each failure's trace.

## Deliberate failure

None. The three "before" tests are committed files of their own (`*.red.ts`), run only by `ci-like.config.ts`.

## VERIFY

- Resolved: the runner is not the laptop. The private-repo runner size (2 CPUs) is from
  `research/04-integrations.md` / the outline; the demo imitates it with `--workers=2` and does not claim to be one.
- Resolved: `POST /api/test/reset` ("Puts the caller's workspace back to the exact seed. Users and tokens stay
  valid") and `POST /api/test/workspaces` are in `app/README.md`; the reset answered OK in the real run. 409 for a
  duplicate email is in `app/SPEC.md` and in the real run.
- Resolved: worker-scoped fixtures with `{ scope: 'worker' }`, automatic fixtures with `{ auto: true }`,
  `testInfo.testId`, `test.describe.configure({ mode: 'parallel' })`, `trace: 'retain-on-failure'` (research/01
  Fixtures, Parallelism, Test info, Trace viewer).
- Resolved: the outline's other fix for shared records, test locks (`test('...', { lock: 'name' }, ...)`), is in
  research/01 (1.63 release notes). It is mentioned, not used: unique data needs no lock.
- Resolved: "Report status: Ready" comes after about 4 to 5 seconds (real run: 4.4 s), so the fixed assertion gets
  10 seconds, as in lesson 18.2.
- Open: the three red runs on the course repo's GitHub Actions page (run IDs) need a push; not done here.
