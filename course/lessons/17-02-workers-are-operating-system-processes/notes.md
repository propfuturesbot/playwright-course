# 17.2 Workers are operating-system processes

- **Type:** demo
- **Code:** `counter.spec.ts`, `workers.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A module-level `let counter = 0` looks shared by every test in the file. `workers.config.ts` runs the file with
`workers: 2` and `fullyParallel: true`, so its four tests are spread over two worker processes. Each test adds one
and prints `testInfo.workerIndex`, `process.pid` and the counter: two process ids, and the counter reaches 2 in
each worker, never 4. Every worker is its own operating-system process with its own copy of the module.

## Commands on camera

```sh
npx playwright test -c course/lessons/17-02-workers-are-operating-system-processes/workers.config.ts
```

Real result on 2026-12-13 (pids differ every run; which worker logs first varies):

```text
Running 4 tests using 2 workers

test 2: worker 1, pid 74974, counter 1
test 1: worker 0, pid 74975, counter 1
  ✓  1 counter.spec.ts:7:3 › test 2 counts (94ms)
  ✓  2 counter.spec.ts:7:3 › test 1 counts (95ms)
test 3: worker 1, pid 74974, counter 2
test 4: worker 0, pid 74975, counter 2
  ✓  3 counter.spec.ts:7:3 › test 3 counts (79ms)
  ✓  4 counter.spec.ts:7:3 › test 4 counts (80ms)

  4 passed (499ms)
```

The same run recorded the way the course worker records it (video on, slowMo 500): the same pattern, `4 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: workers are OS processes that run independently and cannot communicate; the default is half the CPU
  cores; `--workers` and `workers` in the config set the count; `fullyParallel` lets tests of one file run in
  parallel (https://playwright.dev/docs/test-parallel). `testInfo.workerIndex` is the worker's index.
- Open: none.
