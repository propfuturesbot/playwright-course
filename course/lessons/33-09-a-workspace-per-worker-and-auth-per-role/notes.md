# 33.9 A workspace per worker and auth per role

- **Type:** demo
- **Code:** `fixtures.ts`, `customers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The isolation layer of the framework. A worker-scoped fixture (`{ scope: 'worker' }`) creates one fresh Orderly
workspace per worker with `POST /api/test/workspaces`, named after `workerInfo.parallelIndex`, and deletes it when
the worker ends. A second worker fixture signs in each role through the API once per worker and writes its storage
state under `playwright/.auth` (`worker-<parallelIndex>-<role>.json`). An automatic test fixture puts the worker's
workspace back to the seed with `POST /api/test/reset` before every test. `adminPage` and `viewerPage` open their own
contexts from those files, so one test can show both roles side by side: the viewer presses "Delete customer" and the
server refuses with 403, while the admin still sees the customer.

## Commands on camera

```sh
npx playwright test course/lessons/33-09-a-workspace-per-worker-and-auth-per-role --project=chromium
npx playwright test course/lessons/33-09-a-workspace-per-worker-and-auth-per-role --project=chromium --workers=4
```

Real result of the first command on 2026-12-12 (through `course/tools/verify-lesson.py`, which runs it with
`--reporter=list`): `4 passed (1.7s)`, "Running 4 tests using 4 workers", one workspace per worker:

```text
  ✓  1 [chromium] › …/customers.spec.ts:3:1 › each worker has its own workspace (101ms)
  ✓  2 [chromium] › …/customers.spec.ts:32:1 › every test starts from the seed (111ms)
  ✓  4 [chromium] › …/customers.spec.ts:13:1 › an edit stays inside this workspace (112ms)
  ✓  3 [chromium] › …/customers.spec.ts:39:1 › admin and viewer side by side (272ms)

  4 passed (1.7s)
```

The second command was not run separately (the first already used 4 workers on this machine).

## Deliberate failure

None.

## VERIFY

- Resolved: worker-scoped fixtures use the tuple form `[async (..., use, workerInfo) => ..., { scope: 'worker' }]`
  and the types go in the second generic of `extend`; `{ auto: true }` for the reset fixture; non-auto fixtures are
  lazy (research/01, Fixtures). `playwright.request.newContext({ baseURL })` and `apiRequestContext.storageState({
  path })`, and storage state is interchangeable between `APIRequestContext` and `BrowserContext` (research/01, API
  testing). `playwright/.auth` is the docs' recommended folder and is in the repo's `.gitignore` (research/01,
  Authentication).
- Resolved (outline VERIFY): the endpoints come from the built app (`app/README.md`, `app/server/CONTRACT-NOTES.md`):
  `POST /api/test/workspaces` (no auth) returns `{ workspace: { id, name }, users: { admin, manager, viewer } }`,
  each user with `email`, `password` and `token`, optional body `{ name }`; `POST /api/test/reset` and
  `DELETE /api/test/workspace` take any role's bearer token. Sign-in is `POST /api/auth/login`. There is no separate
  sign-up step: the test endpoint is the sign-up for tests.
- Resolved: the outline's "a viewer who cannot see the delete button" is not how Orderly works. The viewer sees
  "Delete customer"; after the confirm dialog the API answers 403 and the toast says "You do not have permission
  to do that." (`app/web/src/api/client.ts`). The test shows that real behaviour.
- Resolved: names from the app: `workspace-name` test id (`app/web/TESTIDS.md`), heading "Avery Abbot" and company
  "Bluefern Supply" for `cus_001` (`app/server/src/seed.ts`), the status region "Notifications".
- Open: the second command (`--workers=4`) is for the camera; check that the terminal shows four workers.
