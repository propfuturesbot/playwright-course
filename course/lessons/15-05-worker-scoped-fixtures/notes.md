# 15.5 Worker-scoped fixtures

- **Type:** demo
- **Code:** `fixtures.ts`, `workspaces.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A `workspace` fixture with `{ scope: 'worker' }`, written in the tuple syntax and typed through the second generic
of `base.extend`. Once per worker it creates an Orderly workspace named after `workerInfo.workerIndex` ("Worker 0
shop"), hands it to every test that worker runs, and deletes it when the worker shuts down. Because a worker
fixture cannot use test fixtures such as `request`, it makes its own API context from the worker-scoped
`playwright` fixture. Four tests run on two workers, and each logs and checks the workspace name in Orderly's
header: two tests share "Worker 0 shop", two share "Worker 1 shop", and no workspace is shared across workers.

## Commands on camera

```sh
npx playwright test workspaces.spec.ts --workers=2
```

Real result on 2026-12-12:

```text
Running 4 tests using 2 workers

/dashboard: Worker 0 shop
/customers: Worker 1 shop
  ✓  2 [chromium] › …/workspaces.spec.ts:7:3 › /dashboard shows my worker's workspace (123ms)
  ✓  1 [chromium] › …/workspaces.spec.ts:7:3 › /customers shows my worker's workspace (112ms)
/orders: Worker 0 shop
/tasks: Worker 1 shop
  ✓  3 [chromium] › …/workspaces.spec.ts:7:3 › /orders shows my worker's workspace (107ms)
  ✓  4 [chromium] › …/workspaces.spec.ts:7:3 › /tasks shows my worker's workspace (103ms)

  4 passed (1.0s)
```

(Line numbers are those of the committed file; the run above was made before the page list moved into a
`const`, which shifted the test from line 5 to line 7.)

## Deliberate failure

"A worker fixture cannot use `page`" (outline question 3). Edit `fixtures.ts` (do not commit it), then run the
same command:

- old text: `  workspace: [async ({ playwright }, use, workerInfo) => {`
- new text: `  workspace: [async ({ playwright, page }, use, workerInfo) => {`

Real output on 2026-12-12:

```text
worker fixture "workspace" cannot depend on a test fixture "page" defined in <builtin>.

   at course/lessons/15-05-worker-scoped-fixtures/fixtures.ts:7

   5 |
   6 | // Second generic: fixtures that live as long as the worker.
>  7 | export const test = base.extend<{}, { workspace: Workspace }>({
     |                          ^
```

## VERIFY

- Resolved: tuple syntax `[async ({ browser }, use, workerInfo) => {...}, { scope: 'worker' }]`, types as the
  second generic `base.extend<{}, { account: Account }>`, `workerInfo.workerIndex`, "worker fixtures get their own
  timeout equal to the test timeout" (test-fixtures, research/01 line 357).
- Resolved (outline VERIFY): worker fixtures cannot use test-scoped fixtures. Confirmed by the real error above.
- Resolved: `POST /api/test/workspaces` takes an optional `{ "name": "..." }` body; the header shows the workspace
  name in test id `workspace-name` (app/README.md, Shell.tsx); `DELETE /api/test/workspace` deletes the caller's
  workspace.
- Open (recording): two workspaces signed in side by side in two browser windows.
