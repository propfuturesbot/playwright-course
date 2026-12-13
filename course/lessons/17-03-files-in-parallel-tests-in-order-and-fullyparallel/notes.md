# 17.3 Files in parallel, tests in order, and `fullyParallel`

- **Type:** demo
- **Code:** `customers-table.spec.ts`, `in-order.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One spec file with eight customers-table tests (search a name on `/customers`, see its row) and a `beforeAll`
that prints the worker index. With the default mode the whole file goes to one worker, so the eight tests run one
after another in worker 0 even though four workers are allowed. The `fully-parallel` project sets
`fullyParallel: true` and the same eight tests spread over four workers; `beforeAll` now runs in each of the four
workers, because every worker that runs a test of the file runs the file's `beforeAll` for itself. The lesson
config shows `fullyParallel` per project; the course's own `playwright.config.ts` sets it once at the top.

## Commands on camera

The lesson config starts Orderly itself (`webServer`), or reuses the one on port 4100.

```sh
npx playwright test -c course/lessons/17-03-files-in-parallel-tests-in-order-and-fullyparallel/in-order.config.ts --project=in-order
npx playwright test -c course/lessons/17-03-files-in-parallel-tests-in-order-and-fullyparallel/in-order.config.ts --project=fully-parallel
```

Real results on 2026-12-12. `--project=in-order`: `Running 8 tests using 1 worker`, one `beforeAll in worker 0`,
every test printed `in worker 0`, `8 passed (1.6s)`. `--project=fully-parallel` (paths shortened):

```text
Running 8 tests using 4 workers

beforeAll in worker 3
beforeAll in worker 0
beforeAll in worker 1
beforeAll in worker 2
Avery Ellery in worker 1
Blake Birch in worker 2
Avery Abbot in worker 0
Blake Fenwick in worker 3
  ✓  3 [fully-parallel] › customers-table.spec.ts:28:3 › find Blake Birch (162ms)
  ...
  8 passed (1.1s)
```

`python3 course/tools/verify-lesson.py` on this folder on 2026-12-12 (course config, chromium, which sets
`fullyParallel: true`): `8 passed (1.1s)`, `VERIFY PASS`.

TODO(recording): the two HTML reports side by side (durations and worker indexes), with `--reporter=html`.

## Deliberate failure

None.

## VERIFY

- Resolved: `fullyParallel: true` "in config or per project" and "parallel tests run in separate workers and each
  runs `beforeAll`/`afterAll` for itself" (research/01 Parallelism, https://playwright.dev/docs/test-parallel).
  `fullyParallel` is a TestProject property (research/01 API list).
- Resolved by the real run: `beforeAll` ran 4 times for 8 tests, once in each worker, not once per test. Say "in
  each worker that runs tests of this file", not "before every test".
- Resolved: the names come from the running app: table "Customers", search box labelled "Search customers", row
  headers "Avery Abbot" ... "Blake Holloway" (first page of the Demo Company seed). The tests only read data.
- Open: worker start order and which test lands in which worker change from run to run; narrate the pattern, not
  the exact numbers.
