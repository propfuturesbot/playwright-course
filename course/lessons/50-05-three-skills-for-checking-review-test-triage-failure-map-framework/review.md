# Review of TASKS-01 (lecture 50.4)

Machine checks: `VERIFY PASS` for the 50.4 folder.

1. `tasks-board.spec.ts:10` — the assertions run right after the
   drag. The board moves the card at once and saves afterwards
   (`app/web/src/pages/Tasks.tsx`, "Optimistic update with
   rollback"). With the save answering 500 after 3 seconds, this
   test passed 3 of 3 runs (2026-12-12). It can pass while the
   feature is broken. Fix: wait for the save, reload, assert
   again.
2. `tasks-board.spec.ts:13` — "4 tasks" is true only because the
   seed has 3 tasks per column. Correct in a fresh workspace;
   say so in a comment.
3. No duplicated helper: sign-in and workspace come from
   `course/lessons/_shared/` through `fixtures.ts`.

The fixed test, and a test that shows the fixed check can fail,
are in `reviewed.spec.ts`.
