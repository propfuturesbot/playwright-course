# 37.5 Workers, runner size and cost

- **Type:** demo
- **Code:** `workers.config.ts`, `timings.md`
- **Playwright:** 1.66.0

## What it demonstrates

`workers: process.env.CI ? 1 : undefined` is the docs' advice: one worker on CI for stability, the default
(half the CPU cores) on a laptop. The same Orderly suite is timed with 1, 2 and 4 workers on one machine and as
four one-worker shards, and the numbers go into `timings.md`. The lesson of the table: more workers gave
diminishing returns (6.7 s, 5.2 s, 4.9 s), and four shards cut the wait to the slowest shard (4.7 s) while the
machine time grew to 9.8 s, because every shard pays for starting Orderly and a browser again. On GitHub that
machine time is what is billed. The 3.7-second dashboard test alone sets the floor of every setup.

## Commands on camera

```sh
npx playwright test -c course/lessons/37-05-workers-runner-size-and-cost/workers.config.ts --workers=1 --reporter=dot
#   ... --workers=2, --workers=4
npx playwright test -c course/lessons/37-05-*/workers.config.ts --workers=1 --shard=1/4 --reporter=dot
#   ... --shard=2/4, 3/4, 4/4
```

Real results on 2026-12-12, this laptop (18 cores), each run timed start to end:

```text
--workers=1                  1 skipped, 10 passed (6.3s)   wall 6.7s
--workers=2                  1 skipped, 10 passed (4.8s)   wall 5.2s
--workers=4                  1 skipped, 10 passed (4.4s)   wall 4.9s
--workers=1 --shard=1/4      3 passed (1.1s)               wall 1.5s
--workers=1 --shard=2/4      3 passed (2.0s)               wall 2.3s
--workers=1 --shard=3/4      2 passed (4.3s)               wall 4.7s
--workers=1 --shard=4/4      1 skipped, 2 passed (941ms)   wall 1.3s
```

## Deliberate failure

None.

## VERIFY

- Resolved: "We recommend setting workers to "1" in CI environments to prioritize stability and
  reproducibility", `workers: process.env.CI ? 1 : undefined`, and "for wider parallelization use sharding"
  (https://playwright.dev/docs/ci, research/01 section 4d). `-j, --workers` default 50% (research/01 Command
  line; `npx playwright test --help`).
- Resolved: standard GitHub runners: `ubuntu-latest` 4 CPU on public repos, 2 CPU on private; Linux 2-core
  $0.006 per minute (research/04 section 8, from the two GitHub docs pages). Not said as fact on camera until
  re-read on recording day.
- Open: all timings are from a laptop. The outline wants real Actions durations (one runner at 1, 2, 4
  workers, then 4 shards) and the billed minutes; record them on recording day and add the rows to
  `timings.md`. Re-check GitHub's per-minute rates and how billing rounds job minutes on that day.

## Real runs on GitHub (2026-12-13)

`workers.yml` (copied to `.github/workflows/lesson-37-5-workers.yml`) runs the suite on three fresh `ubuntu-latest`
runners at 1, 2 and 4 workers: https://github.com/propfuturesbot/playwright-course/actions/runs/49127018452 (success). Job times 58 s, 45 s, 35 s; the test step itself `10 passed
(8.0s)`, `(7.0s)`, `(6.5s)`; the run's Usage page: 2m 18s run time in total. The four one-worker shards of 37.3
(https://github.com/propfuturesbot/playwright-course/actions/runs/49127013539): job times 49 s, 40 s, 47 s, 34 s, test steps 2.2 s to 5.6 s, Usage 2m 50s in total. gh output in
`ci-run.txt`; rows added to `timings.md`. (The first workers run, 49126756098, failed on the aria-sort test; see 37.2.)
Recorded by `course/video/captures/37-05/` (run page, Usage page, the 37.3 run's Usage page).
