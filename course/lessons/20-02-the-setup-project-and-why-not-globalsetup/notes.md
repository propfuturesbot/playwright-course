# 20.2 The setup project, and why not `globalSetup`

- **Type:** demo
- **Code:** `auth.setup.ts`, `setup-project.config.ts`, `dashboard.test.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The recommended way to log in once. `auth.setup.ts` is a normal test (`test as setup`): it signs in on Orderly's
login page, waits for `**/dashboard`, and saves the context's storage state to `playwright/.auth/user.json`.
`setup-project.config.ts` has a `setup` project that matches `*.setup.ts`, and a `chromium` project that loads the
saved state with `storageState` and runs only after `setup` (`dependencies: ['setup']`). The tests in
`dashboard.test.ts` never log in and start signed in. Because the setup is a test, it gets a report entry, a trace,
fixtures and config options, which `globalSetup` does not.

The tests are named `*.test.ts` on purpose: the repository's root config collects only `*.spec.ts`, and these tests
pass only under this lesson's config (they need the saved state).

## Commands on camera

```sh
npx playwright test -c course/lessons/20-02-the-setup-project-and-why-not-globalsetup/setup-project.config.ts
npx playwright show-report
npx playwright test -c course/lessons/20-02-the-setup-project-and-why-not-globalsetup/setup-project.config.ts --ui
```

Real result of the first command on 2026-12-12 (run while holding the port-4100 lock, `--reporter=list`):

```text
  ✓  1 [setup] › …/auth.setup.ts:9:1 › authenticate (318ms)
  ✓  2 [chromium] › …/dashboard.test.ts:4:1 › starts on the dashboard, signed in (168ms)
  ✓  3 [chromium] › …/dashboard.test.ts:13:1 › opens the customers list (117ms)

  3 passed (2.4s)
```

`verify-lesson.py` is not used for this lecture: it runs the root config, which finds no tests here. Lesson checker
and typecheck were run separately: no problems in this folder. The report, its trace and UI mode were not opened
here. TODO(recording): the report with `authenticate` first and its trace; in UI mode, tick `setup` in the
Projects filter, run it, then untick it.

## Deliberate failure

"Forget the saved state". In a copy of `setup-project.config.ts` (do not commit it) delete the line
`        storageState: authFile,` and run it with `-g "starts on"`. Real output on 2026-12-12: setup passed, then

```text
    Error: expect(page).toHaveURL(expected) failed

    Expected pattern: /\/dashboard$/
    Received string:  "http://localhost:4100/login?next=%2Fdashboard"
    Timeout: 5000ms
```

## VERIFY

- Resolved: https://playwright.dev/docs/auth via research/01-playwright-docs.md (Authentication): setup file with
  `import { test as setup }`, `page.waitForURL(...)`, `page.context().storageState({ path: authFile })`, the
  `setup` project with `testMatch: /.*\.setup\.ts/`, `use.storageState` plus `dependencies: ['setup']`, the
  `playwright/.auth` folder, and "UI mode does not run the `setup` project by default".
- Resolved: https://playwright.dev/docs/test-global-setup-teardown via research/01-playwright-docs.md: project
  dependencies are "the recommended approach"; with `globalSetup` there is no HTML report entry, no trace, no
  fixtures and config options like `headless` and `testIdAttribute` are not applied.
- Resolved: `playwright/.auth/` is in the repository's `.gitignore`.
- Resolved: from the running app: labels "Email", "Password", button "Sign in", redirect to `/dashboard`,
  headings "Dashboard" and "Customers"; signed out, `/dashboard` goes to `/login?next=%2Fdashboard`.
- Open: the UI mode filter wording ("Projects" list) was not looked at in 1.66. TODO(recording).
