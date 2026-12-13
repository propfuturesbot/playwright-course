# 50.5 Three skills for checking: `review-test`, `triage-failure`, `map-framework`

- **Type:** demo
- **Code:** `.claude/skills/review-test/SKILL.md`, `.claude/skills/triage-failure/SKILL.md`, `.claude/skills/map-framework/SKILL.md`, `review.md`, `reviewed.spec.ts`, `triage/tasks-01.md`, `maps/commands.md`, `maps/folders.md`, `maps/helpers.md`, `maps/checks.md`, `maps/data.md`
- **Playwright:** 1.66.0

## What it demonstrates

Three read-only skills. `review-test` runs the machine checks first, then asks "could this pass when the feature
is broken?" On the 50.4 test the answer is yes: the board moves the card at once and saves afterwards, so a save
that fails after 3 seconds still left the test green 3 runs out of 3 (`review.md`, finding with file and line).
`reviewed.spec.ts` is the fix (wait for the save, reload, assert again) plus a test that proves the fixed check can
fail. `triage-failure` classifies a real red run with evidence (`triage/tasks-01.md`). `map-framework` writes five
one-page maps, each line naming the file it came from.

## Commands on camera

```sh
python3 course/tools/verify-lesson.py course/lessons/50-05-three-skills-for-checking-review-test-triage-failure-map-framework
```

Real result of the verifier on 2026-12-12: `2 passed (1.6s)`, then `VERIFY FAIL lesson checker`. That verdict is a false alarm of `course/tools/verify-lesson.py`: it treats any checker line holding the folder prefix and the word "fail" as an error, and this folder's name contains "triage-failure". The checker itself lists no problem for this folder (`node course/tools/check-lessons.mjs`), and `npx tsc --noEmit -p .` reports no error in it (both run 2026-12-12). Fix belongs in the verifier, not in this lesson.

The proof behind review finding 1 (2026-12-12, a scratch copy of the 50.4 test with the save routed to a 500 after
3 seconds, run against an Orderly on port 4173 with `--repeat-each=3`): `3 passed (647ms)`. With an immediate 500
the same copy failed, because the board rolls back quickly; the hole is a slow failing save.

## Deliberate failure

The red run behind the triage note. In `reviewed.spec.ts`, first test, add a route before the drag (do not commit):

- old text:

  ```ts
    const { page } = tasksBoard;
    const saved = page.waitForResponse('**/api/tasks/reorder');
  ```

- new text:

  ```ts
    const { page } = tasksBoard;
    await page.route('**/api/tasks/reorder', (route) =>
      route.fulfill({ status: 500 }),
    );
    const saved = page.waitForResponse('**/api/tasks/reorder');
  ```

Real output on 2026-12-12 (a copy, `…` is its folder):

```text
  1) [chromium] › …/c.spec.ts:6:1 › TASKS-01 a dragged card stays in Done

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 200
    Received: 500

      13 |   const saved = page.waitForResponse('**/api/tasks/reorder');
      14 |   await tasksBoard.drag('Call new leads', 'Done');
    > 15 |   expect((await saved).status()).toBe(200);
```

## VERIFY

- Resolved: the optimistic update and rollback are in `app/web/src/pages/Tasks.tsx` ("Optimistic update with
  rollback"); the save is `POST /api/tasks/reorder`; a failed move reloads the board.
- Resolved: `allowed-tools` with `Bash(...)` patterns follows the example on https://code.claude.com/docs/en/skills
  (`allowed-tools: Bash(git add *) Bash(git commit *) Bash(git status *)`).
- Resolved: `waitForResponse`, `route.fulfill`, `--repeat-each` are in research/01.
- Open: the triage note was written by hand from the real red run above, in the shape the skill asks for. The
  agent session writing it, the review session and the map session are recorded live. The outline's "failed
  Orderly run" with an HTML report should be that run's report.
- Open: triage evidence for web runs must match the reporters set up earlier in the course (trace, report,
  JUnit); the repo config today has `html` and `list`, trace `on-first-retry`.
- Open: `fixtures.ts` and `pages/` are copies of 50.4's lesson-local versions; replace with the framework's.
