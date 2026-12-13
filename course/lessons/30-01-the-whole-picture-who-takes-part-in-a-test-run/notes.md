# 30.1 The whole picture: who takes part in a test run

- **Type:** concept
- **Code:** `who-runs.spec.ts`, `who-runs.config.ts`, `runner.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The parts of one run, printed by the run itself. `who-runs.config.ts` has a `globalSetup` (`runner.ts`) that
prints the runner's process id, and two workers with `fullyParallel`, so each of the two tests gets its own worker
process. Each test prints its `workerIndex`, its own process id, its parent's process id and the programs that
worker process has started (from `ps`, leaving out the `ps` call itself). The UI test asks for `page`: its worker
has started the browser. The API test asks only for `request`: its worker has started nothing, no browser at all.
Both workers' parent is the runner.

## Commands on camera

```sh
npx playwright test -c course/lessons/30-01-the-whole-picture-who-takes-part-in-a-test-run/who-runs.config.ts
```

Real result on 2026-12-13 (macOS, Orderly on a private port with the same seed; the process ids change every run):

```text
runner: pid 1965

Running 2 tests using 2 workers

worker 1: pid 1979, parent 1965, started nothing
  ✓  1 [chromium] › …/who-runs.spec.ts:41:1 › the customers API, no browser (82ms)
worker 0: pid 1978, parent 1965, started chrome-headless-shell
  ✓  2 [chromium] › …/who-runs.spec.ts:28:1 › the customers page, in a browser (180ms)

  2 passed (477ms)
```

Which test starts first, and so which worker number each one gets, can change between runs.

## Deliberate failure

None.

## VERIFY

- Resolved: workers are separate OS processes (https://playwright.dev/docs/test-parallel); here every worker's
  parent process id is the runner's (the process that ran `globalSetup`).
- Resolved: the browser is a child process of the worker that asked for `page`; a test that asks only for
  `request` launches no browser (the `started nothing` line).
- Open: on Linux `ps` cuts program names to 15 characters, so the browser may print as `chrome-headless` there.
