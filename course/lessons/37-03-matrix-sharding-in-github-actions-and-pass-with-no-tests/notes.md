# 37.3 Matrix sharding in GitHub Actions, and `--pass-with-no-tests`

- **Type:** demo
- **Code:** `shards.yml`, `shards.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One job definition becomes four parallel jobs: `strategy.matrix` with `shardIndex: [1, 2, 3, 4]` and
`shardTotal: [4]`, and the test step runs `--shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}`.
`fail-fast: false` keeps the other shards running when one goes red. `shards.config.ts` runs the section's
Orderly suite (kept in lecture 37.2) with `fullyParallel: true`, one worker on CI and `forbidOnly` on CI.
Then the 1.65 change: a sharded run whose filter matches nothing fails with "No tests found", and
`--pass-with-no-tests` turns that into a pass.

## Commands on camera

The four shards, run locally one after another the way the four matrix jobs run them, then the empty filter
without and with `--pass-with-no-tests`:

```sh
npx playwright test -c course/lessons/37-03-matrix-sharding-in-github-actions-and-pass-with-no-tests/shards.config.ts --shard=1/4
#   ... --shard=2/4, 3/4, 4/4
npx playwright test -c course/lessons/37-03-*/shards.config.ts --grep @release-blocker --shard=1/4
npx playwright test -c course/lessons/37-03-*/shards.config.ts --grep @release-blocker --shard=1/4 --pass-with-no-tests
ruby -ryaml -e 'YAML.load_file(ARGV[0])' course/lessons/37-03-*/shards.yml
```

Real results on 2026-12-12 (fresh Orderly per run, this laptop, local mode so several workers):

```text
--- shard 1/4
Running 3 tests using 3 workers, shard 1 of 4
  ✓  1 …/suite/customers-table.spec.ts:24:3 › customers table › 25 rows per page (202ms)
  ✓  2 …/suite/customers-table.spec.ts:13:3 › customers table › shows the first 10 of 60 (226ms)
  ✓  3 …/suite/customers-table.spec.ts:19:3 › customers table › next page moves to page 2 (267ms)
  3 passed (942ms)
--- shard 2/4    3 passed (1.7s)
--- shard 3/4    2 passed (4.2s)
--- shard 4/4    1 skipped, 2 passed (868ms)
--- no match
Error: No tests found
(exit code 1)
--- no match with --pass-with-no-tests
(no output, exit code 0)
```

The YAML parse of `shards.yml` printed no error. The workflow itself was not run (see Open).

## Deliberate failure

The "No tests found" run above is the planned red: `--grep @release-blocker` matches no test, and with
`--shard` the run exits with code 1 and the line `Error: No tests found`. Adding `--pass-with-no-tests`
makes it exit 0.

## VERIFY

- Resolved: the matrix block, `fail-fast: false` and the `--shard` expression are copied from the GitHub
  Actions example on https://playwright.dev/docs/test-sharding (research/01 Sharding, research/04 section 8);
  action versions `actions/checkout@v6` and `actions/setup-node@v6` as on that page.
- Resolved: 1.65 release note: "a sharded run fails with 'No tests found' when nothing matches across all
  shards (`--pass-with-no-tests` to allow)" (research/01 section 2). `--pass-with-no-tests` is in
  `npx playwright test --help` on 1.66.0. The real run above shows both behaviours.
- Resolved: Orderly is installed and built in the workflow exactly like the repo's `.github/workflows/ci.yml`;
  the config's `webServer` starts it. The `$CONFIG` glob is left unquoted so bash expands it to the lesson
  folder (folder names are long; this keeps lines short).
- Open: the real Actions run with four shard jobs side by side, a red shard with the others still running
  (`fail-fast: false`), and the red "No tests found" run on Actions. Copy `shards.yml` to `.github/workflows/`
  on a branch to record it. Not run here.
- Open: artifact uploads come in 37.4; this workflow has none, so the unique-name rule is only said, and shown
  in 37.4.

## Real run on GitHub (2026-12-13)

Copied to `.github/workflows/lesson-37-3-shards.yml` (manual trigger only, no schedule). Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49127013539
(success). Four jobs `playwright-tests (1, 4)` to `(4, 4)`, 34 s to 49 s each; the test steps: shard 1 `3 passed
(2.2s)`, shard 2 `3 passed (3.7s)`, shard 3 `2 passed (5.6s)`, shard 4 `2 passed (1.9s)` with the `fixme` skipped.
The gh output is kept in `ci-run.txt`. The first attempt (run 49126751472) went red: one shard's `install --with-deps`
got a 403 from an apt repository on the runner, and the aria-sort test failed (fixed, see 37.2). The "No tests found"
run is local (the capture runs it); it is not run on Actions. Recorded by `course/video/captures/37-03/`.
