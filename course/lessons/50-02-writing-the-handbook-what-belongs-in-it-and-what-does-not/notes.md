# 50.2 Writing the handbook: what belongs in it and what does not

- **Type:** demo
- **Code:** `AGENTS.md`, `CLAUDE.md`, `handbook.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The handbook for this repo, written in five parts: what the repo is, the commands, the layers table with a
"must not" per layer, the rules (each one next to the check that enforces it), and the definition of done, plus
"facts that are easy to get wrong". `CLAUDE.md` is two lines that import `AGENTS.md` with `@AGENTS.md`, so there
is one text. Every command, script and path the handbook names exists in this repo. `handbook.spec.ts` is a test
written the way the handbook says: fresh workspace, sign-in helper, `getByRole`, web-first assertions.

## Commands on camera

```sh
python3 course/tools/verify-lesson.py course/lessons/50-02-writing-the-handbook-what-belongs-in-it-and-what-does-not
```

Real result of the verifier on 2026-12-12: `1 passed (978ms)`, `VERIFY PASS`.

The fresh agent session asked "what are the rules here?" is recorded live (Open).

## Deliberate failure

None.

## VERIFY

- Resolved: `@path` imports in `CLAUDE.md`, the 200-line target, and that Claude Code can read `AGENTS.md` come
  from research/04 section 7 (code.claude.com/docs/en/memory). The handbook is 70 lines.
- Resolved: every command named exists: `npm run check`, `lint:lessons`, `test:lessons`, `app` (package.json),
  `course/tools/verify-lesson.py`; every path exists (`app/web/TESTIDS.md`, `course/lessons/_shared/*`).
- Resolved: the facts were checked on a running Orderly (port 4173, seed 2026-01-15) on 2026-12-12: a viewer sees
  "Delete customer", the confirm reads "Delete Avery Abbot? This cannot be undone.", the API answers 403 and the
  toast says "You do not have permission to do that."
- Open: the outline wants the framework's layers table (tests, page objects, fixtures, data) matching the 32.2
  Mermaid diagram. That framework is not in the repo yet, so the layers table names the repo's real folders.
  Replace it when the framework part exists.
- Open: the handbook sits in this lesson folder. For the live session it must be copied to the repo root (or the
  agent started in this folder); Claude Code reads `CLAUDE.md` from where it starts and parent folders.
- Open: the live session "what are the rules here?" and its answer.
