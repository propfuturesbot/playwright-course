# 17.5 Test locks and `-exclusive-`

- **Type:** demo
- **Code:** `demo-board.ts`, `board-todo.spec.ts`, `board-doing.spec.ts`, `reset-demo.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two tests in different files change the same shared resource: the task board of Orderly's shared demo workspace.
Each moves one task into Done (through `POST /api/tasks/reorder`), checks that Done shows "4 tasks", and moves the
task back. Run at the same time they see each other's task ("5 tasks") and both fail. A lock fixes it without
slowing the rest of the suite: `{ lock: 'demo-board' }` on one test, `test.describe.configure({ lock:
'demo-board' })` for every test of the other file. A third test resets the whole demo workspace
(`POST /api/test/reset`), which would pull data out from under any test, so it takes the built-in
`'-exclusive-'` lock and runs only when nothing else runs.

## Commands on camera

```sh
npx playwright test course/lessons/17-05-test-locks-and-exclusive --project=chromium --workers=4
npx playwright test board-todo.spec.ts board-doing.spec.ts --project=chromium --workers=2 --repeat-each=3
```

Real results on 2026-12-12 (paths shortened): first command `Running 3 tests using 3 workers`, `3 passed (1.2s)`.
Second command with the locks: `Running 6 tests using 2 workers` ... `6 passed (2.0s)`. See VERIFY for
`verify-lesson.py`.

TODO(recording): the HTML report timeline showing the locked tests never overlapping.

`python3 course/tools/verify-lesson.py course/lessons/17-05-test-locks-and-exclusive` on 2026-12-12: `3 passed (1.1s)`, then `VERIFY PASS`.

## Deliberate failure

The collision. Remove both locks (do not commit):

- `board-todo.spec.ts`, old text:

  ```ts
  test('a to-do task moved to Done', {
    lock: 'demo-board',
  }, async ({ page }) => {
  ```

  new text: `test('a to-do task moved to Done', async ({ page }) => {`
- `board-doing.spec.ts`: delete the line `test.describe.configure({ lock: 'demo-board' });`

Then the second command above. Real output on 2026-12-12 (paths shortened), all six attempts failed:

```text
Running 6 tests using 2 workers

  ✘  2 [chromium] › board-doing.spec.ts:7:1 › a doing task moved to Done (5.1s)
  ✘  1 [chromium] › board-todo.spec.ts:5:1 › a to-do task moved to Done (5.1s)
  ...
  1) [chromium] › board-doing.spec.ts:7:1 › a doing task moved to Done

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('column-count-done')
    Expected: "4 tasks"
    Received: "5 tasks"
    Timeout:  5000ms
```

Each test restores its task in `finally`, so the board is back to 3 tasks in Done afterwards.

## VERIFY

- Resolved (research/01 Parallelism, https://playwright.dev/docs/test-parallel; release notes 1.63-1.65): test
  locks `{ lock: '...' }`, a list `{ lock: ['a', 'b'] }`, on `test.describe`, `test.describe.configure({ lock })`;
  "Locks work across files, workers and projects; acquired before the test starts, released when it finishes";
  built-in `'-exclusive-'`: "runs only when no other tests are running". The 1.66 typings: `lock?: string |
  string[]` on test details and on `describe.configure`.
- Resolved: Orderly test ids `column-count-done` ("3 tasks"), seed tasks `tsk_001` (To do) and `tsk_004` (Doing),
  `POST /api/tasks/reorder { id, column, position }`, `POST /api/test/reset` keeps users and tokens valid
  (app/README.md, server routes).
- Open: the outline's resource ("a workspace setting" and "the buggy-build switch"): Orderly has no settings page,
  and the buggy build (added 2026-12-13, app/README.md "The buggy build") is chosen per request by a header or a
  cookie, so it is not a shared switch that needs a lock. The shared demo task board and the demo reset stand in.
- Open: the list form `{ lock: ['a', 'b'] }` is not in the code (there is no second real shared resource); show it
  on the docs page.
- Open: the docs note that in default and serial modes a lock declared on any test is held for the whole file.
  Not shown here (the course config is fully parallel). `testInfo.locks` (1.66) is in the typings
  ("List of locks declared for the test ... does not indicate whether a lock is currently held"); not used.
- Note: these tests change the shared demo workspace and restore it. They are safe only because of the locks; any
  new test that touches the demo board must take the same lock.
