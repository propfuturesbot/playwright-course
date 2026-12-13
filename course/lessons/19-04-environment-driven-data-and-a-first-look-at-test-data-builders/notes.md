# 19.4 Environment-driven data and a first look at test data builders

- **Type:** demo
- **Code:** `env-login.spec.ts`, `customer-builder.ts`, `customers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two sources of data that are not a fixed file. `env-login.spec.ts` reads the sign-in email and password from
`process.env` and skips with a clear reason when they are not set, so no secret is written in the source.
`customer-builder.ts` is a first, small test data builder: `buildCustomer()` returns a valid new customer with
sensible defaults, the test overrides only the field it cares about (`{ tier: 'Gold' }`), and the name and email
are made unique with `testInfo.testId` plus the time. `customers.spec.ts` creates customers through the form in the
shared demo workspace, where a collision would show at once. The full builder pattern comes in the framework part.

## Commands on camera

Bash (macOS, Linux):

```sh
ORDERLY_EMAIL=manager@orderly.test ORDERLY_PASSWORD=orderly123 npx playwright test env-login.spec.ts
npx playwright test customers.spec.ts --repeat-each=3
```

PowerShell:

```powershell
$env:ORDERLY_EMAIL="manager@orderly.test"; $env:ORDERLY_PASSWORD="orderly123"; npx playwright test env-login.spec.ts
```

Real results on 2026-12-12, chromium:

- `python3 course/tools/verify-lesson.py` (no variables set): `1 skipped`, `2 passed (1.0s)`, VERIFY PASS.
- With `ORDERLY_EMAIL=manager@orderly.test ORDERLY_PASSWORD=orderly123`: `1 passed (922ms)`.
- Two runs of `customers.spec.ts --repeat-each=3` started one second apart in two shells: `6 passed (1.1s)` each,
  no name collision.
- The PowerShell line was not run here (no Windows machine). TODO(recording): run it on Windows.

The demo credentials are public test data printed on Orderly's sign-in page; on a real project they would be a
CI secret.

## Deliberate failure

"A fixed name instead of a built one". In `customer-builder.ts` (do not commit it) change

- old text: ``  const id = `${test.info().testId}-${Date.now().toString(36)}`;``
- new text: `  const id = 'fixed';`

then run `npx playwright test customers.spec.ts -g standard --repeat-each=2`. Real output on 2026-12-12: the first
repeat passed, the second could not save (the email already exists in the workspace) and failed after 5.2 s:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('heading', { name: 'Customer fixed' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

## VERIFY

- Resolved: https://playwright.dev/docs/test-parameterize (passing environment variables): `process.env.USER_NAME`
  style values, the Bash form `USER_NAME=me PASSWORD=secret npx playwright test`, the PowerShell form
  `$env:USER_NAME=me`; the page advises against storing secrets in source. Same in research/01-playwright-docs.md.
- Resolved: https://playwright.dev/docs/test-parallel via research/01-playwright-docs.md (Parallelism): "unique ids
  from `testInfo.testId`" to avoid shared state. `test.info()` is the current `TestInfo`.
- Resolved: `testInfo.testId` alone was enough for repeats inside one run (a test with `--repeat-each=2` and an id
  from `testId` only passed, 2026-12-12), but it is the same in a second run started at the same time against the
  same Orderly, hence the time suffix. Say it that way on camera.
- Resolved: from the running app: textboxes "Name", "Email", "Company", combobox "Tier" (Standard, Gold, Platinum),
  button "Save"; the saved customer's page has the name as its heading. Login page: "Email", "Password",
  "Sign in"; the dashboard heading "Dashboard".
- Open: the duplicate-email message the form shows on the failing repeat was not captured. TODO(recording).
- Resolved (2026-12-13): the tests delete the customers they create (afterEach), so the shared demo workspace
  stays at its seed of 60 for later tests in the same run that count customers.
