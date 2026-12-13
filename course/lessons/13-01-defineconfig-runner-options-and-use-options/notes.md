# 13.1 `defineConfig`: runner options and `use` options

- **Type:** demo
- **Code:** `lesson.config.ts`, `login.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A walk through a basic Orderly config, top to bottom. The top level holds runner options, which decide how the run
behaves: `testDir`, `fullyParallel`, `forbidOnly`, `retries`, `workers` (half the CPU cores locally, one on CI),
`globalTimeout` and `reporter`. The `use` block holds what every test gets: `baseURL` and `trace`. The spec opens
`/login`, and `baseURL` turns it into `http://localhost:4100/login`. Then `baseURL` is moved to the wrong level:
TypeScript complains, and the run shows the option silently doing nothing.

## Commands on camera

```sh
npx playwright test -c course/lessons/13-01-defineconfig-runner-options-and-use-options/lesson.config.ts
npx playwright show-report
```

Real result on 2026-12-12:

```text
Running 2 tests using 2 workers

  ✓  2 …/login.spec.ts:12:1 › the demo accounts are listed (91ms)
  ✓  1 …/login.spec.ts:3:1 › the sign-in page opens through baseURL (102ms)

  2 passed (781ms)
```

The lesson config has no `projects`, so the list shows no `[chromium]` prefix. The HTML report is written to
`playwright-report/` at the repository root (next to `package.json`). The `webServer` block is explained in 13.5.

## Deliberate failure

"An option at the wrong level". Edit `lesson.config.ts` (do not commit it): delete the line
`    baseURL: 'http://localhost:4100',` from `use` and add `  baseURL: 'http://localhost:4100',` under
`  testDir: '.',`.

`npx tsc --noEmit` on 2026-12-12:

```text
…/lesson.config.ts(6,3): error TS2769: No overload matches this call.
```

The run (same command) on 2026-12-12:

```text
  ✘  1 …/login.spec.ts:3:1 › the sign-in page opens through baseURL (51ms)
  ✘  2 …/login.spec.ts:12:1 › the demo accounts are listed (51ms)

  1) …/login.spec.ts:3:1 › the sign-in page opens through baseURL

    Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
    Call log:
      - navigating to "/login", waiting until "load"
```

The runner does not reject the misplaced option; only the type check and the failing navigation give it away.

## VERIFY

- Resolved: the basic options `testDir`, `fullyParallel`, `forbidOnly: !!process.env.CI`,
  `retries: process.env.CI ? 2 : 0`, `workers` ("also accepts percentage e.g. `'50%'`"),
  `globalTimeout: 60 * 60 * 1000`, `reporter`, `use: { baseURL, trace }` (test-configuration, research/01
  line 288); "test runner options are top-level, do not put them into the `use` section" (outline quoting the
  docs page).
- Resolved: `trace: 'on-first-retry'` (test-use-options); `reporter` as a list of `[name, options]` with the html
  option `open: 'never'` (test-reporters).
- Resolved: page facts from the running app: heading "Sign in", region "Demo accounts" listing
  `admin@orderly.test`.
- Open: `workers: '50%'` was not shown to change the worker count (two tests used two workers here).
- Open (recording): the headed run on /login and the HTML report.
