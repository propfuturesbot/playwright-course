# 20.3 One account per worker

- **Type:** demo
- **Code:** `fixtures.ts`, `accounts.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One shared account breaks as soon as parallel tests change server-side data. `fixtures.ts` follows the docs'
"one account per parallel worker" recipe for Orderly: a worker-scoped `workerStorageState` fixture picks a file name
from `test.info().parallelIndex` under the project's `outputDir`, makes this worker's account (the admin of a fresh
workspace from `POST /api/test/workspaces`), signs in on the login page in a page opened with
`storageState: undefined`, and saves the state. The built-in `storageState` fixture is overridden to use that file,
so every test of the worker starts signed in as the worker's own user. `accounts.spec.ts` opens four pages and logs
which user each worker is.

## Commands on camera

```sh
npx playwright test accounts.spec.ts
npx playwright test accounts.spec.ts --workers=2
```

Real results on 2026-12-12, chromium:

- `python3 course/tools/verify-lesson.py`: `4 passed (1.3s)` with four workers and four different users, for
  example `worker 0: admin.7f6ae6c2@orderly.test`, `worker 1: admin.1c0dfb27@orderly.test`. VERIFY PASS.
- `--workers=2`: `4 passed (1.2s)`; worker 0 ran `/dashboard` and `/orders` as `admin.2d8d3dba@orderly.test`,
  worker 1 ran `/customers` and `/tasks` as `admin.95b8f24a@orderly.test` (the saved file is reused inside a
  worker). The addresses differ on every run.

TODO(recording): two Orderly windows signed in as two of these users.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/auth via research/01-playwright-docs.md (one account per parallel worker):
  `baseTest.extend<{}, { workerStorageState: string }>`, the `storageState` override, the worker fixture with
  `{ scope: 'worker' }`, `test.info().parallelIndex`, `test.info().project.outputDir`, and
  `browser.newPage({ storageState: undefined })`. We write `object` instead of `{}` for the empty test-fixture
  type; the type check accepts it and the repository's lint rules reject `{}`.
- Resolved: https://playwright.dev/docs/test-parallel via research/01-playwright-docs.md: a restarted worker keeps
  its `parallelIndex` and gets a new `workerIndex`, which is why the file name uses `parallelIndex`.
- Resolved: the docs say state under `outputDir` is cleaned before every run, so a file from an older run (whose
  in-memory Orderly is gone) is never reused.
- Resolved: `baseURL` is passed to `browser.newPage()` from `test.info().project.use.baseURL`, because a page made
  from the `browser` fixture does not get the config's `use` options.
- Resolved: from the running app: the Account menu shows the user's email; workspace admins created by
  `POST /api/test/workspaces` have addresses like `admin.<id>@orderly.test`.
- Open: the docs sign up or log in an existing account per index; Orderly's test API makes a whole fresh workspace
  instead. Say so on camera.
