# 16.7 `default: false`, `--project` and environments as projects

- **Type:** demo
- **Code:** `environments.config.ts`, `smoke.spec.ts`, `customers.spec.ts`, `slow-report.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Environments modelled as projects: `local` and `staging` run the same tests with a different `baseURL` and
different `retries`; a `smoke` project picks one file with `testMatch`; a `slow` project (the 4.5-second sales
report) has `default: false`, so a plain run leaves it out. Then the three ways to select: a plain run, every
project with `--project="*"`, and a wildcard name. Orderly has no real staging server, so `staging` reaches the
same Orderly through a second address, `http://127.0.0.1:4100`; the smoke test prints the `baseURL` it got.

## Commands on camera

```sh
npx playwright test -c course/lessons/16-07-default-false-project-and-environments-as-projects/environments.config.ts --list
npx playwright test -c course/lessons/16-07-default-false-project-and-environments-as-projects/environments.config.ts --list --project="*"
npx playwright test -c course/lessons/16-07-default-false-project-and-environments-as-projects/environments.config.ts --list --project="s*"
npx playwright test -c course/lessons/16-07-default-false-project-and-environments-as-projects/environments.config.ts
npx playwright test -c course/lessons/16-07-default-false-project-and-environments-as-projects/environments.config.ts --project="*"
```

Real results on 2026-12-12 (paths shortened):

- `--list`: `[local]` and `[staging]` each list customers and smoke, `[smoke]` lists smoke; `Total: 5 tests in 2
  files`. No `[slow]`.
- `--list --project="*"`: the same five plus `[slow] › slow-report.spec.ts:5:1 › the sales report gets ready`;
  `Total: 6 tests in 3 files`.
- `--list --project="s*"`: `[staging]` (2), `[smoke]` (1) and `[slow]` (1); `Total: 4 tests in 3 files`. A
  wildcard that matches a `default: false` project selects it.
- Plain run: `Running 5 tests using 5 workers`, `dashboard on http://localhost:4100` (twice) and
  `dashboard on http://127.0.0.1:4100`, `5 passed (934ms)`.
- `--project="*"`: `Running 6 tests using 6 workers` ... `✓  6 [slow] › slow-report.spec.ts:5:1 › the sales report
  gets ready (4.5s)`, `6 passed (5.3s)`.

With the course config the three spec files run on chromium only; see VERIFY for `verify-lesson.py`.

`python3 course/tools/verify-lesson.py course/lessons/16-07-default-false-project-and-environments-as-projects` on 2026-12-12: `3 passed (5.2s)` (the three spec files on chromium), then `VERIFY PASS`.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): `default: false` is documented on the TestProject API (1.66 typings: "To run a project
  with `default: false`, select it with the `--project` command line option. A project with `default: false` still
  runs when another running project lists it in dependencies or teardown"), and in the 1.64 release notes with
  `--project="*"`. The real runs above confirm both. The course's own `playwright.config.ts` also uses
  `default: false` for firefox, webkit and external.
- Resolved: per-project `baseURL` and `retries` for environments, and `testMatch` / `testIgnore` to split tests,
  are on the Projects guide (research/01). `--project` "supports '*' wildcard" (`npx playwright test --help`).
- Resolved: Orderly listens on both `127.0.0.1` and `::1`, so `http://127.0.0.1:4100` reaches the same server.
- Open: the outline's "slow visual project" is a slow report project here; visual comparison comes later in the
  course and needs committed baselines.
- Open: there is no real staging Orderly; say "a stand-in for staging" on camera.
