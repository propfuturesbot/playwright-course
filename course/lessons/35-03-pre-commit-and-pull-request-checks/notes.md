# 35.3 Pre-commit and pull-request checks

- **Type:** demo
- **Code:** `hooks/pre-commit`, `pull-request.yml`, `gate.config.ts`, `smoke.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two checkpoints. Locally, a plain git `pre-commit` hook runs the quick checks in seconds: the type-check, the
lint, and `npx playwright test --list --forbid-only` (lists the tests without running them, and fails on a
focused test). On every pull request, `pull-request.yml` runs the full gate on a clean runner: type-check, lint,
the lesson and architecture checks, then the `@smoke` tests through `gate.config.ts`, where
`forbidOnly: !!process.env.CI` turns a leftover `test.only` into a failed run. The deliberate failure is that
leftover `test.only`: locally it quietly runs one test, on CI it stops the run.

## Commands on camera

```sh
sh course/lessons/35-03-pre-commit-and-pull-request-checks/hooks/pre-commit
npx playwright test -c course/lessons/35-03-pre-commit-and-pull-request-checks/gate.config.ts
CI=1 npx playwright test -c course/lessons/35-03-pre-commit-and-pull-request-checks/gate.config.ts
```

Real results on 2026-12-12 (fresh Orderly each run):

The hook, run with `sh` from the repo root (exit 1). The type-check passed; the lint step stopped the commit
because, at that moment, other uncommitted work in the same checkout did not lint (two config files that no
tsconfig includes). That is exactly the hook's job. Open: the green hook run (`pre-commit: all good`) was not
seen here; record it on a clean checkout.

```text
pre-commit: type-check
pre-commit: lint

~/…/.agent2629.config.ts
  0:0  error  Parsing error: … was not found by the project service. …
```

The gate, locally and with `CI=1` (same output both times):

```text
Running 2 tests using 1 worker

  ✓  1 [chromium] › …/smoke.spec.ts:6:1 › the dashboard opens for a signed-in admin @smoke (147ms)
  ✓  2 [chromium] › …/smoke.spec.ts:19:1 › the customers list opens @smoke (127ms)

  2 passed (922ms)
```

`npx playwright test course/lessons/35-03-...` under the repo config, run by `course/tools/verify-lesson.py`:

```text
Running 2 tests using 2 workers

  ✓  1 [chromium] › …/smoke.spec.ts:19:1 › the customers list opens @smoke (166ms)
  ✓  2 [chromium] › …/smoke.spec.ts:6:1 › the dashboard opens for a signed-in admin @smoke (191ms)

  2 passed (976ms)

VERIFY PASS
```

`pull-request.yml` was parsed with Ruby's `YAML.load_file` (9 steps) and `hooks/pre-commit` with `sh -n`. The
workflow has not run on GitHub.

## Deliberate failure

A leftover focused test. Edit `smoke.spec.ts` (never commit it):

- old text: `test('the customers list opens', {`
- new text: `test.only('the customers list opens', {`

Real output on 2026-12-12. With `CI=1` (what the runner sets) the run stops before any test:

```text
Error: item focused with '.only' is not allowed due to the 'forbidOnly' option in 'gate.config.ts': "smoke.spec.ts the customers list opens"

   at smoke.spec.ts:19

  17 | });
  18 |
> 19 | test.only('the customers list opens', {
     |      ^
```

Without `CI`, the same file quietly runs one test of two, which is how a focused test slips into a commit:

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/smoke.spec.ts:19:6 › the customers list opens @smoke (162ms)

  1 passed (827ms)
```

## VERIFY

- Resolved: `forbidOnly: !!process.env.CI` and `retries: process.env.CI ? 2 : 0` are the configuration page's
  basic options (research/01 "Configuration"); `--forbid-only` and `--list` are in the CLI list (research/01
  "Command line"). The error text above is from the real run.
- Resolved (outline VERIFY, tool): no pre-commit package is installed in this repo and none was added. The hook is
  a plain git hook script, turned on with git's own `git config core.hooksPath <folder>` (git sets it per clone;
  not run here because this session runs no git commands). Open: if the course wants a tool (husky or lefthook),
  read its docs, record its version, and replace the `core.hooksPath` step.
- Resolved: the workflow steps copy the repo's `.github/workflows/ci.yml` (`actions/checkout@v6`,
  `actions/setup-node@v6`, `npx playwright install --with-deps chromium`), which follows
  https://playwright.dev/docs/ci-intro.
- Open: making the gate a required status check is a GitHub branch-protection setting; confirm the wording on
  GitHub's docs and record the real pull request page (red from `test.only`, then green) at filming time.
- Open: the UML deployment diagram is drawn from the workflow at recording time.
