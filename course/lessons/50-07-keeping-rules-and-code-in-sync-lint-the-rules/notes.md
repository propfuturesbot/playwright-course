# 50.7 Keeping rules and code in sync: lint the rules

- **Type:** demo
- **Code:** `AGENTS.md`, `lint-rules.mjs`, `lint-rules.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`lint-rules.mjs` reads a rules file and fails when it names an `npm run` script that is not in `package.json`, or
a path that does not exist. It prints `file:line` for each stale rule and exits 1. `lint-rules.spec.ts` runs it
twice: on this lecture's `AGENTS.md` (green), and on a copy where `npm run test:lessons` became
`npm run test:e2e` (red, with the line named). So the check itself is tested.

## Commands on camera

```sh
node course/lessons/50-07-keeping-rules-and-code-in-sync-lint-the-rules/lint-rules.mjs
python3 course/tools/verify-lesson.py course/lessons/50-07-keeping-rules-and-code-in-sync-lint-the-rules
```

Real result of the first command on 2026-12-12:

```text
ok: every command and path in course/lessons/50-07-keeping-rules-and-code-in-sync-lint-the-rules/AGENTS.md
```

Real result of the verifier on 2026-12-12: `2 passed (706ms)`, `VERIFY PASS`.

## Deliberate failure

Rename a script in the handbook (on a copy, not committed): in `AGENTS.md`,

- old text: `` - `npm run test:lessons`: every lesson test. ``
- new text: `` - `npm run test:e2e`: every lesson test. ``

Real output of `node lint-rules.mjs <copy>` on 2026-12-12 (`…` is the copy's folder), exit code 1:

```text
x …/AGENTS.md:6 names "npm run test:e2e", which is not in package.json
1 stale rule(s)
```

## VERIFY

- Resolved: the script uses only Node built-ins (`node:fs`, `node:path`, `node:url`); the spec uses
  `child_process.spawnSync` and `testInfo.outputPath` (research/01, Test info).
- Open: the outline's story renames a real script in the repo and shows the failed check on a GitHub pull request.
  This repo has no workflow that runs `lint-rules.mjs`; the workflow, the pull request and the red then green check
  must be made and recorded. Workflow steps come from the CI part of the course.
- Open: the Mermaid diagram linking each handbook claim to the file it names.
- Open: the check reads one file; point it at the real root `AGENTS.md` and `CLAUDE.md` once they exist.
