# 37.1 Workers versus shards

- **Type:** concept, with a demo
- **Code:** `workers.config.ts`, `workers-vs-shards.yml`, `ci-run.txt` (the suite is the one in 37.2's lesson folder)
- **Playwright:** 1.66.0

## What it demonstrates

Two kinds of parallelism on the same Orderly suite. Workers are processes on one machine: `workers.config.ts`
uses one worker on CI (the docs' advice), the default (half the logical CPU cores) locally, and `WORKERS=<n>`
to override it for the comparison. Shards are slices of the suite, each run on its own machine: `--shard=1/2`
and `--shard=2/2`. `fullyParallel: true` hands out single tests rather than whole files, to workers and shards.
`workers-vs-shards.yml` runs the suite both ways on GitHub Actions: one job with two workers on one runner,
and a two-job shard matrix (`shardIndex: [1, 2]`, `shardTotal: [2]`).

## Facts (docs only)

- https://playwright.dev/docs/test-parallel: Playwright Test runs several worker processes at the same time;
  they are OS processes, orchestrated by the test runner. Default workers: half the logical CPU cores.
- https://playwright.dev/docs/ci: "We recommend setting workers to "1" in CI environments to prioritize
  stability and reproducibility"; for wider parallelization, consider sharding across CI jobs.
- https://playwright.dev/docs/test-sharding: sharding splits the tests into shards that run on multiple
  machines simultaneously; `--shard=x/y`.

## Commands on camera

```sh
WORKERS=2 npx playwright test -c course/lessons/37-01-workers-versus-shards/workers.config.ts
npx playwright test -c course/lessons/37-01-workers-versus-shards/workers.config.ts --shard=1/2
npx playwright test -c course/lessons/37-01-workers-versus-shards/workers.config.ts --shard=2/2
```

## VERIFY

Real local results on 2026-12-13 (Orderly already running on 4100, fresh seed):

```text
WORKERS=2 ...           Running 11 tests using 2 workers      1 skipped, 10 passed (4.5s)
--shard=1/2 (WORKERS=2) Running 5 tests using 2 workers, shard 1 of 2   5 passed (1.5s)
--shard=2/2 (WORKERS=2) Running 6 tests using 2 workers, shard 2 of 2   1 skipped, 5 passed (3.9s)
```

(Against a shared Orderly whose data other runs had changed, the customers search test failed; the suite
needs a fresh seed.)

## Real run on GitHub (2026-12-13)

Copied to `.github/workflows/lesson-37-1-workers-vs-shards.yml` (manual trigger only, as the lesson file).
Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49131710368 (success).
`one-runner` 35 s: "Running 11 tests using 2 workers", 1 skipped, 10 passed (6.1s). `shards (1, 2)` 42 s:
"Running 5 tests using 1 worker, shard 1 of 2", 5 passed (3.3s). `shards (2, 2)` 51 s: "Running 6 tests using
1 worker, shard 2 of 2", 1 skipped, 5 passed (6.7s). The gh output is kept in `ci-run.txt`. Recorded by
`course/video/captures/37-01/`.
