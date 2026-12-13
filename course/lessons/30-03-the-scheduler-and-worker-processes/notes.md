# 30.3 The scheduler and worker processes

- **Type:** demo
- **Code:** `workers.config.ts`, `customers.spec.ts`, `orders.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

How the runner spreads tests over worker processes. Two files (customers and orders, three tests each, signed in as
the read-only viewer) run with `workers: 2` and `fullyParallel: false`: each file goes to one worker and its tests
run there in order, so one worker prints `test 1, 2, 3 in this worker` for customers and the other for orders. Every
test prints `testInfo.workerIndex` and `testInfo.parallelIndex`, and a module-level counter shows that each worker
has its own copy of a "global" variable. With `--fully-parallel` the same six tests spread over the workers one by
one and every counter starts at 1 again. The `perfetto` reporter writes a timeline with one lane per worker.

## Commands on camera

`python3 course/tools/verify-lesson.py` on the Mac, 2026-12-12: `6 passed` on chromium, then VERIFY PASS (checker and typecheck clean).

Run from the repository root. The lesson config starts Orderly itself (`webServer`).

```sh
npx playwright test -c course/lessons/30-03-the-scheduler-and-worker-processes/workers.config.ts --headed
npx playwright test -c course/lessons/30-03-the-scheduler-and-worker-processes/workers.config.ts --fully-parallel --workers=3
```

Then open `test-results/perfetto.json` in the Perfetto UI (https://ui.perfetto.dev, "Open trace file").

Real results on 2026-12-12. Port 4100 on the build machine was held by a recording session, so the runs were made
headless in the Linux image `mcr.microsoft.com/playwright:v1.66.0-noble` on a copy of the repo with its own
port 4100. First command without `--headed` (paths shortened):

```text
Running 6 tests using 2 workers

orders: the heading shows: worker 1, parallel 1, test 1 in this worker
customers: the table loads: worker 0, parallel 0, test 1 in this worker
  ✓  1 orders.spec.ts:23:1 › orders: the heading shows (115ms)
  ✓  2 customers.spec.ts:23:1 › customers: the table loads (118ms)
orders: the table loads: worker 1, parallel 1, test 2 in this worker
  ✓  3 orders.spec.ts:30:1 › orders: the table loads (97ms)
customers: the filters are there: worker 0, parallel 0, test 2 in this worker
  ✓  4 customers.spec.ts:30:1 › customers: the filters are there (106ms)
customers: pages of ten: worker 0, parallel 0, test 3 in this worker
  ✓  6 customers.spec.ts:37:1 › customers: pages of ten (100ms)
orders: one order opens: worker 1, parallel 1, test 3 in this worker
  ✓  5 orders.spec.ts:37:1 › orders: one order opens (179ms)

  6 passed (995ms)
```

Second command:

```text
Running 6 tests using 3 workers

customers: the table loads: worker 0, parallel 0, test 1 in this worker
customers: pages of ten: worker 2, parallel 2, test 1 in this worker
customers: the filters are there: worker 1, parallel 1, test 1 in this worker
  ...
orders: the heading shows: worker 2, parallel 2, test 1 in this worker
orders: the table loads: worker 0, parallel 0, test 1 in this worker
orders: one order opens: worker 1, parallel 1, test 1 in this worker
  6 passed (897ms)
```

Each test file is imported again by every worker that runs one of its tests, so every counter starts at 1.

`test-results/perfetto.json` from the first run has two thread lanes named `Worker 0` and `Worker 1` (95 slices).

The same folder under the repo config (`npx playwright test course/lessons/30-03-the-scheduler-and-worker-processes
--project=chromium`, the command `verify-lesson.py` runs): `Running 6 tests using 6 workers`, `6 passed (886ms)`,
because the repo config sets `fullyParallel: true`. Lesson checker and `tsc --noEmit`: no problem in this folder.
The headed run and the Perfetto UI were not opened here. TODO(recording): two headed Chromium windows side by side
and the timeline in the Perfetto UI.

## Deliberate failure

None.

## VERIFY

- Resolved: `workers`, `fullyParallel`, `--fully-parallel`, `-j, --workers`, `testInfo.workerIndex` and
  `testInfo.parallelIndex` are in research/01 (Parallelism, Command line). "A restarted worker keeps
  `parallelIndex` and gets a new `workerIndex`" is in research/01 Parallelism (shown in 30.10).
- Resolved: the `perfetto` reporter (1.63): default output `test-results/perfetto.json` in the current folder,
  confirmed by the run (the file appeared in the repository root's `test-results`, which is git-ignored).
- Open (outline VERIFY): how the dispatcher groups tests and decides to reuse a worker was not read in the
  microsoft/playwright source. Only what the logged run shows may be said: one file per worker without
  `fullyParallel`, one test at a time per worker with it, and (30.2) a new worker for each project.
- Open: re-run on the Mac with `--headed` before recording.
