# 50.3 Skills as task recipes: the anatomy of a `SKILL.md`

- **Type:** demo
- **Code:** `.claude/skills/write-test/SKILL.md`, `write-test.mmd`, `add-task.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One skill, `write-test`, built up from its frontmatter (`name`, `description`) to seven numbered steps: know the
scenario, read before writing, decide the lowest layer, write it where it goes (a table), prove it, report, do not
commit. `write-test.mmd` is the Mermaid flowchart of those steps. `add-task.spec.ts` is what the skill produces
for "a manager adds a task to To do", proved by the verifier and by `--repeat-each=5` as step 5 asks.

## Commands on camera

```sh
python3 course/tools/verify-lesson.py course/lessons/50-03-skills-as-task-recipes-the-anatomy-of-a-skill-md
npx playwright test course/lessons/50-03-skills-as-task-recipes-the-anatomy-of-a-skill-md --repeat-each=5
```

Real result of the verifier on 2026-12-12: `1 passed (967ms)`, `VERIFY PASS`.

`--repeat-each=5` on 2026-12-12, run against an Orderly on port 4173 (a scratch config, so it did not hold port
4100): `5 passed (775ms)`.

The agent picking the skill from its description, then `/write-test`, is a live session (Open).

## Deliberate failure

None.

## VERIFY

- Resolved on https://code.claude.com/docs/en/skills (read 2026-12-12): project skills live in
  `.claude/skills/<skill-name>/SKILL.md`; all fields optional, `description` recommended ("Claude uses this to
  decide when to apply the skill"); invoked as `/skill-name` or automatically; `allowed-tools` "Accepts a space-
  or comma-separated string, or a YAML list"; `disable-model-invocation: true` stops automatic loading (default
  `false`); keep `SKILL.md` under 500 lines. Both options are named in narration, not used in this skill.
- Resolved: the same page says project skills load "from `.claude/skills/` in the directory where you start it
  and in every parent directory up to the repository root". So the live session starts in this lesson folder,
  or the skill is copied to the repo root's `.claude/skills/`.
- Resolved: labels from the running page: region "To do", button "Add task", textbox "Task title", button "Add",
  test id `column-count-todo` ("4 tasks" after one add; the seed has 3 per column).
- Resolved: `--repeat-each <N>` is in research/01 (Command line).
- Open: the live session (automatic pick, then `/write-test`).
