# 54.5 Question bank: architecture and framework design

- **Type:** interview
- **Code:** `answers.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The framework's layers in one small file. A page object, `CustomersPage`, assigns its locators in the
constructor (the 1.65 class-fields fix). Fixtures wire it: `users` makes a fresh workspace, `customers` signs in and
hands over the page object; each logs when it runs, so the log shows fixtures are lazy: the test that asks for
`customers` gets both, the one that asks only for `users` gets one. A custom matcher, `toBeRefused`, names a check
that repeats. The first test holds no locators: it calls `open`, `find` and asserts on the page object's `names`.
The second uses the matcher on a viewer's delete (403). The third logs what the runner hands a test: project name,
worker index and file.

## Commands on camera

```sh
npx playwright test course/lessons/54-05-question-bank-architecture-and-framework-design
```

Real result:

```text
Running 3 tests using 1 worker
fixture: fresh workspace
fixture: signed-in customers page
  ✓  1 [chromium] › answers.spec.ts:59:1 › tests hold no locators (1.3s)
fixture: fresh workspace
  ✓  2 [chromium] › answers.spec.ts:65:1 › a matcher for a repeated rule (33ms)
project chromium
worker 0
file answers.spec.ts
  ✓  3 [chromium] › answers.spec.ts:75:1 › one run, from the inside (0ms)
  3 passed (1.7s)
```

Run on 2026-12-13 on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time. Earlier the same day the tests also passed with `npx playwright test <folder> --project=chromium --workers=1` against port 4100.

## Deliberate failure

None.

## VERIFY

- Resolved: constructor-assigned locators (33.6), fixtures (33.8), `expect.extend` (33.11), confirmed by the run.
- Open: layer names follow the framework part; lint rules, typed env and environments as projects are answered in
  the film only.
