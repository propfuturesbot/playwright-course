# 15.8 Fixture `timeout`, `box` and `title`

- **Type:** demo
- **Code:** `fixtures.ts`, `report-tidy.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three tuple options that change how a fixture is timed and how it shows up. The worker-scoped `account` fixture
signs up a new Orderly workspace (`POST /api/auth/signup`, the slow part) with `timeout: 60_000`, so only it gets a
bigger budget instead of the whole test timeout, and with `title: 'sign up a workspace'`, so the report names the
work instead of the variable. The `headers` helper is `box: true`: gone from the report. `customersPage` is
`box: 'self'`: its own line disappears but its two inner steps, "sign in" and "open the customers table", stay.
The before and after step trees show the difference.

## Commands on camera

```sh
npx playwright test report-tidy.spec.ts --trace on
npx playwright show-report
```

Real result on 2026-12-12: `1 passed (1.6s)`. The setup steps of that run, printed by a throwaway reporter (not
part of the lesson; actions and assertions left out):

```text
  [hook] Before Hooks
    [fixture] Fixture "browser"
    [fixture] Fixture "context"
    [fixture] Fixture "page"
    [fixture] Fixture "sign up a workspace"
    [test.step] sign in
    [test.step] open the customers table
    [fixture] Fixture "request"
  [hook] After Hooks
    [fixture] Fixture "request"
    [fixture] Fixture "page"
    [fixture] Fixture "context"
```

The same run with the three options removed (`title` line deleted, `{ box: true }` and `{ box: 'self' }` replaced
by `{}`), for the "before" picture:

```text
    [fixture] Fixture "page"
    [fixture] Fixture "account"
    [fixture] Fixture "customersPage"
      [test.step] sign in
      [test.step] open the customers table
    [fixture] Fixture "headers"
    [fixture] Fixture "request"
  [hook] After Hooks
    [fixture] Fixture "request"
    [fixture] Fixture "headers"
    [fixture] Fixture "customersPage"
```

TODO(recording): the same before and after in the trace viewer and the HTML report.

## Deliberate failure

None. The 60-second budget was not exercised by a slow run; making sign-up slow on purpose needs the
`x-orderly-delay` header (at most 10000 ms per call).

## VERIFY

- Resolved: fixture timeout `{ timeout: 60000 }` (test-fixtures, research/01 line 359); "Fixture timeout: none by
  default (fixture shares the test timeout) ... useful for slow worker-scoped fixtures" (test-timeouts, line 482);
  worker fixtures get their own timeout equal to the test timeout (line 357).
- Resolved: `{ box: true }` "hides the fixture step from UI mode / trace / reports; `box: 'self'` hides only the
  fixture itself but keeps inner steps"; custom title `{ title: 'my fixture' }` (lines 363-364). The 1.66.0 fixture
  types accept `timeout`, `title` and `box?: boolean | 'self'`. The real step trees above agree.
- Resolved: API facts: `POST /api/auth/signup` takes `{ name, email, password, workspaceName }` (password at least
  8 characters) and returns `{ user, workspace, token }`; `GET /api/me` returns `{ user, workspace }`; a new
  workspace gets the full seed, so the table shows "Showing 1 to 10 of 60 customers".
- Open: the /signup page in the browser (outline) is not used; the fixture signs up through the API.
