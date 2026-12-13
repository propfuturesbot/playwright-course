# 16.6 Project dependencies and teardown

- **Type:** demo
- **Code:** `dependencies.config.ts`, `workspace.setup.ts`, `customers.test.ts`, `workspace.teardown.ts`, `seed-file.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three projects in a chain. `setup` creates a named Orderly workspace ("Seeded by setup") with
`POST /api/test/workspaces`, adds the scenario's customer "Mira Okafor" through the API, and leaves the workspace's
users in a git-ignored file. The `chromium` project lists `setup` in `dependencies`, so its tests run only after
setup passed; they sign in to that workspace and find the customer. `setup` names `teardown` as its teardown
project, which deletes the workspace with `DELETE /api/test/workspace` after all dependents finished. Then a
failing setup: dependents do not run, and teardown skips itself because there is nothing to delete. Last,
`--no-deps` runs the tests without their setup, and they fail because the data is not there.

## Commands on camera

```sh
npx playwright test -c course/lessons/16-06-project-dependencies-and-teardown/dependencies.config.ts
npx playwright test -c course/lessons/16-06-project-dependencies-and-teardown/dependencies.config.ts --project=chromium --no-deps
```

Real results on 2026-12-12 (paths shortened), first command:

```text
Running 4 tests using 1 worker

  ✓  1 [setup] › workspace.setup.ts:6:1 › seed a workspace (54ms)
  ✓  2 [chromium] › customers.test.ts:12:1 › the seeded workspace is open (114ms)
  ✓  3 [chromium] › customers.test.ts:19:1 › the seeded customer is there (932ms)
  ✓  4 [teardown] › workspace.teardown.ts:5:1 › delete the workspace (22ms)

  4 passed (2.2s)
```

`--no-deps` right after it: `Running 2 tests using 1 worker`, both failed with
`Error: ENOENT: no such file or directory, open '…/playwright/.auth/seeded-workspace.json'` (the teardown of the
previous run removed the file and the workspace), `2 failed`.

The tests end in `.test.ts` so the course's main config (which runs `*.spec.ts`) leaves the chain alone; this
folder has no `*.spec.ts`, so `course/tools/verify-lesson.py` has nothing to run. The runs above were made under the
port-4100 lock. TODO(recording): the HTML report with the setup test listed first, and `/customers` of the seeded
workspace in the browser.

## Deliberate failure

Setup fails. In `workspace.setup.ts` (do not commit), old text:

```ts
  const created = await request.post('/api/test/workspaces', {
    data: { name: 'Seeded by setup' },
```

new text (Orderly's fault switch makes the call answer 503):

```ts
  const created = await request.post('/api/test/workspaces', {
    headers: { 'x-orderly-fail': '503' },
    data: { name: 'Seeded by setup' },
```

Real output of the first command on 2026-12-12 (paths shortened):

```text
Running 4 tests using 1 worker

  ✘  1 [setup] › workspace.setup.ts:6:1 › seed a workspace (27ms)
  -  2 [teardown] › workspace.teardown.ts:5:1 › delete the workspace

  1) [setup] › workspace.setup.ts:6:1 › seed a workspace

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 201
    Received: 503
...
  1 failed
    [setup] › workspace.setup.ts:6:1 › seed a workspace
  1 skipped
  2 did not run
```

The teardown still ran (and skipped itself); the two chromium tests did not run. An earlier version without the
skip failed in teardown on a stale file, which is why setup now deletes leftovers first and teardown checks.

## VERIFY

- Resolved (research/01 Projects and Global setup, https://playwright.dev/docs/test-projects,
  https://playwright.dev/docs/test-global-setup-teardown): `dependencies`, a setup project matched by `testMatch`,
  `teardown` on the setup project ("runs after all dependent projects"), "if a dependency fails, dependent projects
  are not run", `--no-deps` "ignores all dependencies and teardowns", setup written with
  `import { test as setup } from '@playwright/test'`. Project dependencies are "the recommended approach" over
  `globalSetup`, with reports, traces and fixtures (interview question 3).
- Resolved by the real run: the teardown project runs even when setup fails.
- Resolved: `POST /api/test/workspaces` (optional `{ "name" }`), `POST /api/customers` with a bearer token,
  `DELETE /api/test/workspace`, and the `x-orderly-fail` header (app/README.md). `playwright/.auth/` is in
  `.gitignore`.
- Open: the outline's `POST /api/test/seed` (named scenarios) does not exist in Orderly; the setup creates a fresh
  workspace and seeds its scenario through the normal API instead.
