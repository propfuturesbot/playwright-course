# 38.3 Run less, learn sooner: `--last-failed` and `--only-changed`

- **Type:** demo
- **Code:** `orders.spec.ts`, `customers.spec.ts`, `last-failed.config.ts`, `fail-fast.yml`
- **Playwright:** 1.66.0

## What it demonstrates

Two ways to run fewer tests. After a run, Playwright lists the failed tests by id in the last-run file
(`<outputDir>/.last-run.json`); `--last-failed` reads it and runs only those, so a fix to three tests is proven in
about a second instead of a full run. `--only-changed` runs only test files that changed in Git: uncommitted changes
by default, or the changes since a ref. `fail-fast.yml` is the documented pull-request pattern: a full-history
checkout (`fetch-depth: 0`), changed tests first with `--only-changed=origin/$GITHUB_BASE_REF`, then the full suite,
because the docs call `--only-changed` a heuristic that might miss tests.

## Commands on camera

```sh
npx playwright test -c course/lessons/38-03-run-less-learn-sooner-last-failed-and-only-changed/last-failed.config.ts
cat test-results/.last-run.json
npx playwright test -c course/lessons/38-03-run-less-learn-sooner-last-failed-and-only-changed/last-failed.config.ts --last-failed
npx playwright test -c course/lessons/38-03-run-less-learn-sooner-last-failed-and-only-changed/last-failed.config.ts --only-changed
npx playwright test -c course/lessons/38-03-run-less-learn-sooner-last-failed-and-only-changed/last-failed.config.ts --only-changed=HEAD~1
```

These were run on 2026-12-12 on macOS in a scratch copy of the course files that is its own Git repository (the
agent writing this lesson may not run Git in the course repo), calling `node_modules/.bin/playwright`, the same binary
`npx playwright` runs. The first run is the deliberate failure below.

Red run (three tests broken), exit 1:

```text
Running 5 tests using 2 workers
  ✓  1 …/customers.spec.ts:12:1 › the customers page opens (132ms)
  ✓  3 …/customers.spec.ts:18:1 › the first page counts all customers (135ms)
  ✘  2 …/orders.spec.ts:12:1 › the orders page opens (5.1s)
  ✘  4 …/orders.spec.ts:18:1 › ORD-1040 is listed (5.1s)
  ✘  5 …/orders.spec.ts:24:1 › a new order can be started (5.2s)
  3 failed
  2 passed (16.7s)
```

`test-results/.last-run.json` after it (written in the directory the command runs from):

```json
{
  "status": "failed",
  "failedTests": [
    "de3f15501f825e0a6f88-84e8972d160e1d88ace1",
    "de3f15501f825e0a6f88-e55e007ac62e0bbca8c2",
    "de3f15501f825e0a6f88-f1fe42d6532fe44475c3"
  ]
}
```

After the fix, `--last-failed`, exit 0:

```text
Running 3 tests using 1 worker
  ✓  1 …/orders.spec.ts:12:1 › the orders page opens (120ms)
  ✓  2 …/orders.spec.ts:18:1 › ORD-1040 is listed (128ms)
  ✓  3 …/orders.spec.ts:24:1 › a new order can be started (143ms)
  3 passed (1.1s)
```

`--last-failed` once more, now that nothing failed: `Error: No tests found`, exit 1.

`customers.spec.ts` edited and not committed, `--only-changed`: only that file ran, `2 passed (951ms)`. After
committing the edit, `--only-changed=HEAD~1`: the same two tests, `2 passed (948ms)`. `--only-changed=HEAD` with
nothing changed printed nothing and exited 0.

`verify-lesson.py` on 2026-12-12 (both spec files under the repo config): `5 passed (1.0s)`; the script then printed `VERIFY FAIL lesson checker`, a false alarm: it flags any checker line
that contains its folder name and the word "fail", and this folder name contains "last-failed". The checker itself
lists no problem for this folder, and `npx tsc --noEmit -p .` shows no error in it (both run on 2026-12-12).

## Deliberate failure

Three tests broken at once in `orders.spec.ts` (on a scratch copy, never committed):

- `name: 'Orders', level: 1` becomes `name: 'Order list', level: 1`
- `name: /ORD-1040/` becomes `name: /ORD-1400/`
- `toHaveURL(/\/orders\/new$/)` becomes `toHaveURL(/\/orders\/create$/)`

First lines of the real output are in the red run above; the first error was:

```text
    Error: expect(locator).toBeVisible() failed
    Error: element(s) not found
```

A trap found while making this lesson: the first try also renamed a test title (`'ORD-1040 is listed'` to
`'ORD-1400 is listed'`). After the title was put back, `--last-failed` ran only 2 tests: the last-run file stores
test ids, and the renamed test was a different test. Change the code, not the title, when following this demo.

## VERIFY

- Resolved: `--last-failed` ("Only re-run the failures"), `--last-failed-file` (default
  `<outputDir>/.last-run.json`), `--only-changed [ref]` ("Only run test files that have been changed between 'HEAD'
  and 'ref'. Defaults to running all uncommitted changes. Only supports Git.") from the real
  `npx playwright test --help` of 1.66.0 and research/01 Command line.
- Resolved: the Fail-Fast pattern (`fetch-depth: 0`, `--only-changed=origin/$GITHUB_BASE_REF` on `pull_request`,
  "a heuristic and might miss tests", full run afterwards) from https://playwright.dev/docs/ci (research/01 CI).
  `fail-fast.yml` was parsed as YAML on 2026-12-12; it was not run on GitHub.
- Resolved: with the repo-root working directory, the last-run file and `test-results/` land in the directory the
  command runs from, as the real run shows.
- Open (outline VERIFY): persisting `.last-run.json` between attempts of "Re-run failed jobs" on GitHub is a course
  build with no docs recipe; it is not in `fail-fast.yml` and was not built or run. Decide before scripting.
- Open: the pull-request checks page with the changed-tests step first needs a real pull request.
