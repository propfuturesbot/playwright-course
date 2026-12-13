# 15.1 Why fixtures beat hooks

- **Type:** demo
- **Code:** `hooks-vs-fixture.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The same setup written twice in one file. The "hooks" group opens Orderly's customers page in `beforeEach` and
logs a clean-up in `afterEach`; the hooks run for both of its tests, even the API-only "health answers" test that
never needs the page. The "fixtures" group gets the same setup from a `customersPage` fixture made with
`base.extend`, setup and teardown in one function around `use`. Only the test that asks for `customersPage`
runs it; the "health answers" test asks only for `request`, logs nothing and opens no page.

## Commands on camera

```sh
npx playwright test
```

Real result on 2026-12-13 (course config, `--project=chromium --workers=1`):

```text
beforeEach: customers for "lists customers"
afterEach: clean up after "lists customers"
  ✓   4 [chromium] › …/hooks-vs-fixture.spec.ts:21:3 › hooks: a set menu › lists customers (135ms)
beforeEach: customers for "health answers"
afterEach: clean up after "health answers"
  ✓   5 [chromium] › …/hooks-vs-fixture.spec.ts:27:3 › hooks: a set menu › health answers (95ms)
fixture: customers for "lists customers"
fixture: clean up after "lists customers"
  ✓   6 [chromium] › …/hooks-vs-fixture.spec.ts:44:3 › fixtures: order what you need › lists customers (109ms)
  ✓   7 [chromium] › …/hooks-vs-fixture.spec.ts:50:3 › fixtures: order what you need › health answers (2ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: the reasons (encapsulation, reusable, on demand, composable, flexible, no grouping by setup) are from
  https://playwright.dev/docs/test-fixtures; "on demand" is visible in the run above.
- Open: none.
