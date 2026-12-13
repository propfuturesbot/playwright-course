# 30.2 From `npx playwright test` to a list of tests

- **Type:** demo
- **Code:** `collect.config.ts`, `global-setup.ts`, `health.setup.ts`, `customers.test.ts`, `orders.test.ts`
- **Playwright:** 1.66.0

## What it demonstrates

What the runner does before any test starts. The lesson config has `testDir`, a `testMatch` per project, three
projects (`setup`, `chromium`, `firefox`) and `dependencies: ['setup']`. Every file prints its process id when it
is loaded, so a run shows which process loads the config and imports the test files. `--list` collects and prints
the tests without starting Orderly, `globalSetup` or a browser: 3 files become 7 tests, because the two test files
are multiplied by two projects and the setup test is listed first. `--project=chromium` keeps the setup project,
because chromium depends on it.

## Commands on camera

Run from the repository root. The lesson config starts Orderly itself (`webServer`).

```sh
npx playwright test -c course/lessons/30-02-from-npx-playwright-test-to-a-list-of-tests/collect.config.ts --list
npx playwright test -c course/lessons/30-02-from-npx-playwright-test-to-a-list-of-tests/collect.config.ts --list --project=chromium
npx playwright test -c course/lessons/30-02-from-npx-playwright-test-to-a-list-of-tests/collect.config.ts --reporter=list --workers=2
```

Real results on 2026-12-12. Port 4100 on the build machine was held by a recording session, so these runs were
made in the Linux image `mcr.microsoft.com/playwright:v1.66.0-noble` (with the repo's packages) on a copy of the
repo, where the container had its own port 4100. Process ids will differ on camera.

Re-run on the Mac on 2026-12-12 under the port lock: the first command printed the same `Total: 7 tests in 3
files`. The third command gave `5 passed`, `2 failed`: both failures were the `[firefox]` browser tests with
`browserType.launch: Failed to launch the browser process` ("Could not find profile folder"), a problem of this
machine's Firefox install, not of the lesson. Fix Firefox on the recording machine (or record with
`--project=setup --project=chromium`) before filming the third command.

First command (no `[WebServer]` and no `globalSetup` line: listing starts nothing):

```text
[pid 26] config loaded
[pid 26] importing health.setup.ts
[pid 26] importing customers.test.ts
[pid 26] importing orders.test.ts
Listing tests:
  [setup] › health.setup.ts:5:1 › Orderly answers
  [chromium] › customers.test.ts:5:1 › the sign-in page opens
  [chromium] › customers.test.ts:12:1 › the customers API needs a session
  [chromium] › orders.test.ts:5:1 › the orders page asks you to sign in
  [firefox] › customers.test.ts:5:1 › the sign-in page opens
  [firefox] › customers.test.ts:12:1 › the customers API needs a session
  [firefox] › orders.test.ts:5:1 › the orders page asks you to sign in
Total: 7 tests in 3 files
```

Second command: the same, without the three `[firefox]` lines, `Total: 4 tests in 3 files`.

Third command, the run that logs each stage (paths shortened):

```text
[pid 25] config loaded
[WebServer] 
[WebServer] > orderly@0.1.0 start
[WebServer] > node scripts/start.mjs
[WebServer] 
[WebServer] Orderly is running at http://localhost:4100
[WebServer] API docs: http://localhost:4100/api/docs
[WebServer] Test API and switches: on
[pid 25] globalSetup
[pid 25] importing health.setup.ts
[pid 25] importing customers.test.ts
[pid 25] importing orders.test.ts

Running 7 tests using 2 workers

[pid 82] config loaded
[pid 82] importing health.setup.ts
  ✓  1 [setup] › health.setup.ts:5:1 › Orderly answers (10ms)
[pid 94] config loaded
[pid 95] config loaded
[pid 94] importing customers.test.ts
[pid 95] importing orders.test.ts
  ✓  3 [chromium] › orders.test.ts:5:1 › the orders page asks you to sign in (73ms)
  ✓  2 [chromium] › customers.test.ts:5:1 › the sign-in page opens (77ms)
  ✓  4 [chromium] › customers.test.ts:12:1 › the customers API needs a session (9ms)
[pid 296] config loaded
[pid 296] importing customers.test.ts
[pid 303] config loaded
[pid 303] importing orders.test.ts
  ✓  5 [firefox] › customers.test.ts:5:1 › the sign-in page opens (448ms)
  ✓  7 [firefox] › customers.test.ts:12:1 › the customers API needs a session (9ms)
  ✓  6 [firefox] › orders.test.ts:5:1 › the orders page asks you to sign in (461ms)

  7 passed (1.9s)
```

Read in order: the runner process loads the config, starts the `webServer` and waits for its URL, runs
`globalSetup`, then imports every test file to collect the tests. Each worker process then loads the config again
and imports only the file it was given. The setup project's worker is not reused for chromium or firefox.

`verify-lesson.py` is not used: it runs the root config, which matches only `*.spec.ts` and finds no tests here.
The lesson checker and `tsc --noEmit` report no problem in this folder.

## Deliberate failure

"My test was not found". In `collect.config.ts`, chromium project (do not commit):

- old text: `      testMatch: /.*\.test\.ts/,` (the first one, under `name: 'chromium'`)
- new text: `      testMatch: /.*\.spec\.ts/,`

Real output of the first command on 2026-12-12 (same container setup):

```text
Listing tests:
  [setup] › health.setup.ts:5:1 › Orderly answers
  [firefox] › customers.test.ts:5:1 › the sign-in page opens
  [firefox] › customers.test.ts:12:1 › the customers API needs a session
  [firefox] › orders.test.ts:5:1 › the orders page asks you to sign in
Total: 4 tests in 3 files
```

No error at all: the chromium project simply matches no file. `--list` shows it in a second.

## VERIFY

- Resolved (outline VERIFY, stage order): confirmed with the logged run above on 1.66.0, not from the source:
  config load, `webServer` start, `globalSetup`, then the runner imports every test file; workers load the config
  again and import their file. `--list` ran neither `webServer` nor `globalSetup` (no `[WebServer]` and no
  `globalSetup` line). The microsoft/playwright runner source was not read.
- Resolved: `testDir`, `testMatch` per project, `projects`, `dependencies`, `globalSetup` and `webServer` with
  `stdout: 'pipe'` are on the configuration, projects and web server pages (research/01 sections Configuration,
  Projects, Web server). `--list`, `--project`, `-c` and `--workers` are in the CLI list (research/01, Command line).
- Open: the Mermaid sequence diagram is drawn from the log above only. The TypeScript transform step is not
  visible in the log; say only what the TypeScript docs say about it.
- Open: re-run on the Mac before recording so the terminal on screen is the Mac's.
