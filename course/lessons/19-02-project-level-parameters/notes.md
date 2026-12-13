# 19.2 Project-level parameters

- **Type:** demo
- **Code:** `role-test.ts`, `roles.config.ts`, `account.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The variation moves from the test file into the config. `role-test.ts` declares a typed option fixture `role`
with `{ option: true }` (default `viewer`) and consumes it in an overridden `page` fixture, so every page arrives
signed in as that role. `roles.config.ts` is typed with `defineConfig<TestOptions>` and has three projects,
`admin`, `manager` and `viewer`, each setting `role` in its `use`. `account.spec.ts` contains no loop at all: it
opens the Account menu and expects `Role: <role>`. The report groups the three results by project.

## Commands on camera

```sh
npx playwright test -c course/lessons/19-02-project-level-parameters/roles.config.ts
npx playwright show-report
```

Real results on 2026-12-12, chromium:

- `python3 course/tools/verify-lesson.py` (repo config, so the option keeps its default `viewer`): `1 passed`,
  VERIFY PASS.
- The lesson config, run under the port-4100 lock: `3 passed (866ms)`, one test each in `[admin]`, `[manager]`
  and `[viewer]`.

A run with the config's own reporters wrote the HTML report to `playwright-report/` in the repository root
(the working folder; ignored by git). It was not opened here.
TODO(recording): the report grouped by the three projects.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/test-parameterize (parameterized projects) read on 2026-12-12: an option
  declared with `{ option: true }` in `base.extend<TestOptions>`, set per project in `use`, the typed
  `defineConfig<TestOptions>`, and an overridden `page` fixture that consumes the option. Option fixtures are also
  in research/01-playwright-docs.md (Fixtures).
- Resolved: from the running app: button "Account"; its open menu shows the text `Role: admin`,
  `Role: manager` or `Role: viewer` for the three demo users.
- Resolved: the lesson config's `webServer.cwd` (`../../../app`) is resolved from the config file's folder; the
  run above started Orderly from it.
- Open: Orderly's pages look almost the same for every role (the Account menu, and the Tasks board loads user
  names only for admin and manager). A page that clearly differs per role would make the browser part stronger.
