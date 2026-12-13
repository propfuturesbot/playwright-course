---
name: write-test
description: Write one Playwright test for one Orderly scenario, in the right lesson folder, and prove it with repeated runs. Use when asked to add, write or automate a test.
---

# Write a test

## Steps

1. Know the scenario. Restate it in one line: who, on which
   page, does what, and what must be true afterwards. If you
   cannot, stop and ask.
2. Read before writing. Open the nearest existing test and the
   helpers in `course/lessons/_shared/`. Take roles, labels and
   test ids from the running page or `app/web/TESTIDS.md`.
3. Decide the lowest layer. If the setup is data, create it
   through the API (`createWorkspace`, `page.request`), not by
   clicking. Click only what the scenario is about.
4. Write the test where it goes (table below). Follow
   `AGENTS.md`: `getByRole` first, web-first assertions, lines of
   68 characters or fewer.
5. Prove it. Run
   `python3 course/tools/verify-lesson.py <folder>` until it
   prints `VERIFY PASS`, then once more with
   `npx playwright test <file> --repeat-each=5` (only when no
   other run holds port 4100).
6. Report: the files you changed, the commands you ran with
   their real results, anything you could not find a stable
   locator for.
7. Do not commit, push or open a pull request.

## Where it goes

| You are adding | Put it in |
|---|---|
| A test for lecture S.L | `course/lessons/<SS-LL-slug>/*.spec.ts` |
| A helper two lectures need | ask first: `course/lessons/_shared/` |
| Anything in `app/` | nowhere: the app is not ours to edit |
