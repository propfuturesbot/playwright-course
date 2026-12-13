# 31.2 Trace modes: all seven and where to use each

- **Type:** demo
- **Code:** `flaky-orders.spec.ts`, `trace-modes.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One flaky Orderly test (its first attempt meets the fault switch, planted and marked in the code) with
`retries: 2`. `trace-modes.config.ts` shows the `trace` option in `use`, in its object form with `mode`,
`snapshots` and `screenshots`. The same test is run with `--trace on`, `--trace retain-on-failure` and
`--trace on-first-retry`, each into its own output folder, and the `trace.zip` files are counted: two, one (the
failed attempt) and one (the first retry). That matches the "Fails, then passes on retry" column of the docs
table. The deliberate failure shows the trap: `on-first-retry` with no retries leaves no trace at all.

## Commands on camera

```sh
npx playwright test -c course/lessons/31-02-trace-modes-all-seven-and-where-to-use-each/trace-modes.config.ts --trace on --output test-results/trace-on
npx playwright test -c course/lessons/31-02-trace-modes-all-seven-and-where-to-use-each/trace-modes.config.ts --trace retain-on-failure --output test-results/trace-retain-on-failure
npx playwright test -c course/lessons/31-02-trace-modes-all-seven-and-where-to-use-each/trace-modes.config.ts --trace on-first-retry --output test-results/trace-on-first-retry
find test-results -name trace.zip
```

Real results on 2026-12-12 (fresh Orderly on port 4100, under the port lock). Every run: first attempt `✘`,
`(retry #1)` `✓`, `1 flaky`, exit 0. The traces left:

```text
--trace on
test-results/trace-on/flaky-orders-the-orders-table-loads-chromium-retry1/trace.zip
test-results/trace-on/flaky-orders-the-orders-table-loads-chromium/trace.zip
--trace retain-on-failure
test-results/trace-retain-on-failure/flaky-orders-the-orders-table-loads-chromium/trace.zip
--trace on-first-retry
test-results/trace-on-first-retry/flaky-orders-the-orders-table-loads-chromium-retry1/trace.zip
```

The config's own object form (`retain-on-failure`, no `--trace`) kept one trace:
`test-results/trace-cfg/flaky-orders-the-orders-table-loads-chromium/trace.zip`.

The other four modes, run the same day against a scratch Orderly on another port: `on-all-retries` kept the
`-retry1` trace only; `retain-on-first-failure` kept the first attempt only; `retain-on-failure-and-retries` kept
the first attempt and `-retry1`; `off` kept none. All match the docs table.

The spec with the repo config, through `course/tools/verify-lesson.py`:

`1 flaky`, VERIFY PASS (2026-12-12).

## Deliberate failure

"`on-first-retry` gives nothing when there are no retries." Edit `flaky-orders.spec.ts` (do not commit it):

- old text: `test.describe.configure({ retries: 2 });`
- new text: `test.describe.configure({ retries: 0 });`

Then run with `--trace on-first-retry`. Real result on 2026-12-12 (scratch Orderly on another port):

```text
Running 1 test using 1 worker
  ✘  1 [chromium] › …/flaky-orders.spec.ts:7:1 › the orders table loads (5.1s)
    Error: expect(locator).toBeVisible() failed
  1 failed
traces:        0
```

Note: `--retries 0` on the command line does not do this, because `test.describe.configure({ retries: 2 })` in the
file wins over it (checked: still `1 flaky` and one trace).

## VERIFY

- Resolved (outline VERIFY): the per-mode table, copied from https://playwright.dev/docs/test-use-options on
  2026-12-12 ("assuming `retries: 2` is configured"):

  | Mode | Passes on first run | Fails, then passes on retry | Fails on every run |
  |---|---|---|---|
  | `'off'` | — | — | — |
  | `'on'` | first run | first run + retry | all three runs |
  | `'retain-on-failure'` | — | first run | all three runs |
  | `'retain-on-first-failure'` | — | first run | first run |
  | `'retain-on-failure-and-retries'` | — | first run + retry | all three runs |
  | `'on-first-retry'` | — | first retry | first retry |
  | `'on-all-retries'` | — | first retry | both retries |

  The middle column was confirmed for all seven modes by the real runs above. The other two columns were not run.
- Resolved: the object form `{ mode, snapshots, screenshots, sources, attachments }`, with `snapshots: true` "a
  shortcut for { dom: true }" and the sub-options `dom`, `aria`, `screen`, on
  https://playwright.dev/docs/api/class-testoptions (2026-12-12); the installed 1.66.0 types agree.
- Resolved: `trace: 'on'` is "not recommended as it's performance heavy" (https://playwright.dev/docs/trace-viewer,
  research/01). `--trace <mode>` and `--output <dir>` are in research/01 (Command line).
- Open: whether to show `snapshots: { aria: true }` on screen: the aria snapshot option is real (API page), but its
  look in the viewer is for 31.3.
