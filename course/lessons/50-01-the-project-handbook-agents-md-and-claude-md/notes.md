# 50.1 The project handbook: `AGENTS.md` and `CLAUDE.md`

- **Type:** demo
- **Code:** `one-handbook.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The course's real rule files, checked for "one source". From 50.2: `CLAUDE.md` (what Claude Code reads) is a
short file whose `@AGENTS.md` line imports the handbook; `AGENTS.md` holds the 7 numbered rules and `CLAUDE.md`
holds none. From 50.6: Copilot's `.github/copilot-instructions.md`, its path-scoped
`.github/instructions/tests.instructions.md` and Cursor's `.cursor/rules/tests.mdc` each name `AGENTS.md` and
repeat none of its 6 rules. The third test is written by the handbook's rules: a fresh workspace and the sign-in
helper (rule 5), `getByRole` locators (rule 3), web-first assertions (rule 4); a manager adds a customer.

## Commands on camera

```sh
npx playwright test course/lessons/50-01-the-project-handbook-agents-md-and-claude-md --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 3 tests using 1 worker
# Claude Code

The rules for every agent in this repo are in one file:

@AGENTS.md

Claude Code only: skills live in `.claude/skills/`. Run a skill
with `/name`.

AGENTS.md: 7 rules
CLAUDE.md: 0 rules
  ✓  1 [chromium] › …/one-handbook.spec.ts:17:1 › CLAUDE.md points, AGENTS.md holds the rules (2ms)
.github/copilot-instructions.md: points to AGENTS.md, 0 rules
.github/instructions/tests.instructions.md: points to AGENTS.md, 0 rules
.cursor/rules/tests.mdc: points to AGENTS.md, 0 rules
  ✓  2 [chromium] › …/one-handbook.spec.ts:29:1 › Copilot and Cursor files only point there (3ms)
  ✓  3 [chromium] › …/one-handbook.spec.ts:44:1 › a manager adds a customer (280ms)
  3 passed (1.1s)
```

## Deliberate failure

None.

## VERIFY

- Resolved: `@path` imports in `CLAUDE.md` (https://code.claude.com/docs/en/memory); Copilot and Cursor file
  locations as resolved in 50.6's notes.
- Resolved: "a rule" here is a numbered line (`1. ` to `7. `) of the handbook; 50.6's `AGENTS.md` is a shorter
  handbook with 6 rules.
- Open: the Mermaid diagram of handbook, skills and per-tool files (outline "Real on screen") is 50.6's
  `rule-files.mmd`; not rendered here.
