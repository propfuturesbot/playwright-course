# 50.4 Three skills for building: `explore-app`, `write-test`, `add-page-object`

- **Type:** demo
- **Code:** `.claude/skills/explore-app/SKILL.md`, `.claude/skills/write-test/SKILL.md`, `.claude/skills/add-page-object/SKILL.md`, `scenarios/tasks-board.md`, `pages/tasks-board.page.ts`, `fixtures.ts`, `tasks-board.spec.ts`, `skills.mmd`
- **Playwright:** 1.66.0

## What it demonstrates

Three skills, each with one outcome and one hard stop. `explore-app` ends in `scenarios/tasks-board.md` (id,
priority, type, steps, expected) and may not write tests. `add-page-object` writes `pages/tasks-board.page.ts`
(locators assigned in the constructor), registers the `tasksBoard` fixture in `fixtures.ts` and stops when an
element has no role, label or test id. `write-test` turns the approved scenario TASKS-01 into
`tasks-board.spec.ts`: drag "Call new leads" from To do to Done with `dragTo()` and check both counts.
`skills.mmd` is the diagram of which skill writes to which folder.

## Commands on camera

```sh
python3 course/tools/verify-lesson.py course/lessons/50-04-three-skills-for-building-explore-app-write-test-add-page-object
npx playwright test course/lessons/50-04-three-skills-for-building-explore-app-write-test-add-page-object --repeat-each=5
```

Real result of the verifier on 2026-12-12: `1 passed (995ms)`, `VERIFY PASS`.

`--repeat-each=5` on 2026-12-12 against an Orderly on port 4173 (scratch config): `5 passed (704ms)`.

## Deliberate failure

None here. Lecture 50.5 shows that this test can pass while the save fails, and fixes it.

## VERIFY

- Resolved: names from the running `/tasks` page (accessibility snapshot, 2026-12-12): regions and lists "To do",
  "Doing", "Done", heading "Tasks", cards as `listitem` with a "Move to..." button, test ids `column-count-todo`,
  `-doing`, `-done` ("3 tasks"). The cards use HTML5 drag and drop (`draggable`, `onDrop` on the list), which
  `locator.dragTo()` drives (research/01, Actions).
- Resolved: the 1.65 `useDefineForClassFields` change is why the class assigns locators in the constructor.
- Resolved: skill frontmatter as in 50.3 (code.claude.com/docs/en/skills).
- Open: the outline's skills come from the mobilewright course (`add-screen`); these are written for this repo.
- Open: `pages/` and `fixtures.ts` are lesson-local because the framework part (page objects, fixtures) is not in
  the repo yet. Rewrite to the framework's folders and fixture names when it exists.
- Open: the live session on `/tasks` (explore, page object, test, repeated runs).
- Open: TASKS-05 (can a viewer drag?) is left "to decide"; it was not checked.
