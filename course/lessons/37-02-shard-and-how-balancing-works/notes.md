# 37.2 `--shard` and how balancing works

- **Type:** demo
- **Code:** `by-file.config.ts`, `fully-parallel.config.ts`, `suite/customers-table.spec.ts`, `suite/orders.spec.ts`, `suite/dashboard.spec.ts`, `suite/tasks.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A small Orderly suite with one long file (`customers-table.spec.ts`, six tests) and three small ones is cut
into four shards with `--shard=x/4 --list`, so nothing runs and the split is visible. With the default
(`by-file.config.ts`, no `fullyParallel`) shards get whole files: the long file fills shard 1 on its own and
shard 2 gets nothing at all. With `fully-parallel.config.ts` (`fullyParallel: true`) the same suite is dealt
test by test, two or three per shard. The `test.fixme` in `tasks.spec.ts` is listed but statically skipped, so
it does not count when the shards are balanced. This suite is also the one lectures 37.3 to 37.7 run.

## Commands on camera

```sh
npx playwright test -c course/lessons/37-02-shard-and-how-balancing-works/by-file.config.ts --list --shard=1/4
#   ... then --shard=2/4, 3/4, 4/4
npx playwright test -c course/lessons/37-02-shard-and-how-balancing-works/fully-parallel.config.ts --list --shard=1/4
#   ... then --shard=2/4, 3/4, 4/4
```

Real output on 2026-12-12 (the "Listing tests:" header lines removed):

```text
== by-file 1/4
  customers-table.spec.ts:13:3 › customers table › shows the first 10 of 60
  customers-table.spec.ts:19:3 › customers table › next page moves to page 2
  customers-table.spec.ts:24:3 › customers table › 25 rows per page
  customers-table.spec.ts:31:3 › customers table › search finds one customer
  customers-table.spec.ts:41:3 › customers table › sorting by name sets aria-sort
  customers-table.spec.ts:47:3 › customers table › the status filter keeps only leads
Total: 6 tests in 1 file
== by-file 2/4
Total: 0 tests in 0 files
== by-file 3/4
  dashboard.spec.ts:5:1 › the sales report finishes loading
  orders.spec.ts:11:1 › orders table lists ORD-1040
  orders.spec.ts:17:1 › status tabs start on All
Total: 3 tests in 2 files
== by-file 4/4
  tasks.spec.ts:5:1 › the To do column has three tasks
  tasks.spec.ts:18:6 › drag a card to Done
Total: 2 tests in 1 file
== fully-parallel 1/4
  customers-table.spec.ts:13:3 › customers table › shows the first 10 of 60
  customers-table.spec.ts:19:3 › customers table › next page moves to page 2
  customers-table.spec.ts:24:3 › customers table › 25 rows per page
Total: 3 tests in 1 file
== fully-parallel 2/4
  customers-table.spec.ts:31:3 › customers table › search finds one customer
  customers-table.spec.ts:41:3 › customers table › sorting by name sets aria-sort
  customers-table.spec.ts:47:3 › customers table › the status filter keeps only leads
Total: 3 tests in 1 file
== fully-parallel 3/4
  dashboard.spec.ts:5:1 › the sales report finishes loading
  orders.spec.ts:11:1 › orders table lists ORD-1040
Total: 2 tests in 2 files
== fully-parallel 4/4
  orders.spec.ts:17:1 › status tabs start on All
  tasks.spec.ts:5:1 › the To do column has three tasks
  tasks.spec.ts:18:6 › drag a card to Done
Total: 3 tests in 2 files
```

Point to make on camera: fully parallel shard 4 lists three tests, but one is the `fixme`, so it carries two
tests of work, like shard 3.

Verification run on 2026-12-12 (`python3 course/tools/verify-lesson.py`, repo config, chromium, fresh Orderly):

```text
Running 11 tests using 9 workers
  ...
  -  11 [chromium] › …/suite/tasks.spec.ts:18:6 › drag a card to Done
  ✓   3 [chromium] › …/suite/dashboard.spec.ts:5:1 › the sales report finishes loading (3.7s)
  1 skipped
  10 passed (4.6s)
VERIFY PASS
```

## Deliberate failure

None. (The empty shard 2 in file mode is the surprise of the lecture, and it is a real result.)

## VERIFY

- Resolved: `--shard <shard>` ("in the form current/all", 1-based) and `--list` are in `npx playwright test
  --help` on 1.66.0 and in research/01 (Command line).
- Resolved: balancing rules from https://playwright.dev/docs/test-sharding (research/01 Sharding): by default
  whole files are sharded; with `fullyParallel: true` single tests are balanced; statically skipped tests
  (`test.skip()`, `test.fixme()`) are not counted. The real `--list` output above agrees.
- Resolved: labels from the running app: the customers table (caption "Customers"), "Showing 1 to 10 of 60
  customers", "Page 2 of 6", "Rows per page", the searchbox "Search customers", the "Name" column header with
  `aria-sort`, the Status select; orders link "ORD-1040" and tab "All"; the dashboard table "Sales by category";
  test id `column-count-todo` ("3 tasks") from `app/web/TESTIDS.md`.
- Resolved: `fully-parallel.config.ts` spreads the file config (`...byFile`) instead of passing two configs to
  `defineConfig`, because merging configs is not described in the research file.
- Open: the browser shot of the customers table and the docs page "balancing shards" part (recording).

## Real CI finding (2026-12-13)

The first GitHub runs of 37.3 to 37.5 failed `sorting by name sets aria-sort`: Received "descending". The
customers table starts sorted by Name ascending, so one click on the header sorts descending; locally the old
`/ascending/` assertion passed only because it could match the state before the click re-rendered. The test now
expects `'descending'` (same line, so the `--list` output above is unchanged).

Recorded for the walk by `course/video/captures/37-02/capture.spec.ts`: the docs' Balancing Shards part, the signed-in
customers table, and the real `--list` output of both configs.
