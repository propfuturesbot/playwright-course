# 13.2 Which files are tests: `testDir`, `testMatch`, `testIgnore`

- **Type:** demo
- **Code:** `lesson.config.ts`, `tests/ui/login.spec.ts`, `tests/api/health.spec.ts`, `tests/orderly.setup.ts`, `tests/wip/orders.spec.ts`, `tests/helpers/paths.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A small Orderly test folder with UI specs, API specs, a `*.setup.ts` file, a helper and a work-in-progress folder.
`testDir` tells the runner where to look, `testMatch` which file names count as tests (here `*.spec.ts` and
`*.setup.ts`, instead of the default `**/*.@(spec|test).?(c|m)[jt]s?(x)`), and `testIgnore` keeps `wip/` out.
`--list` shows what would run without running it: before `testIgnore`, after it, and after renaming a spec so it
no longer matches. The helper `paths.ts` never appears, because its name matches no pattern.

## Commands on camera

```sh
npx playwright test -c course/lessons/13-02-which-files-are-tests-testdir-testmatch-testignore/lesson.config.ts --list
npx playwright test -c course/lessons/13-02-which-files-are-tests-testdir-testmatch-testignore/lesson.config.ts
```

Real results on 2026-12-12. Without `testIgnore` (the line commented out for this run):

```text
Listing tests:
  api/health.spec.ts:3:1 › the API answers
  orderly.setup.ts:3:1 › Orderly is up
  ui/login.spec.ts:4:1 › the sign-in page opens
  wip/orders.spec.ts:3:1 › cancel an order with a reason
Total: 4 tests in 4 files
```

With `testIgnore: '**/wip/**'` (the committed config):

```text
Listing tests:
  api/health.spec.ts:3:1 › the API answers
  orderly.setup.ts:3:1 › Orderly is up
  ui/login.spec.ts:4:1 › the sign-in page opens
Total: 3 tests in 3 files
```

The run itself: `3 passed (766ms)`.

## Deliberate failure

"A test that never runs". Rename `tests/ui/login.spec.ts` to `tests/ui/login.ts` (do not commit it), then run the
`--list` command. Real output on 2026-12-12: the sign-in test is gone, with no warning.

```text
Listing tests:
  api/health.spec.ts:3:1 › the API answers
  orderly.setup.ts:3:1 › Orderly is up
Total: 2 tests in 2 files
```

## VERIFY

- Resolved: `testIgnore`, `testMatch`, default match `**/*.@(spec|test).?(c|m)[jt]s?(x)` (test-configuration,
  research/01 line 290); `testDir` relative to the config file; `--list` (test-cli). Glob strings and arrays are
  accepted (`testMatch?: string|RegExp|Array<string|RegExp>` in 1.66.0 types).
- Resolved: `import { test as setup }` for setup files (research/01 line 371). `GET /api/health` and
  `GET /api/version` answer without sign-in (app/SPEC.md, misc routes).
- Resolved: the repo config also collects these specs (its `testMatch` covers `course/lessons/**/*.spec.ts`), so
  the work-in-progress test calls `test.fixme()` and shows as skipped there instead of failing.
- Open (recording): the Configuration page section on filtering tests and the `--list` row of the CLI page.
