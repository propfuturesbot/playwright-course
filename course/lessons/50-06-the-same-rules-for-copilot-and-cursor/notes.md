# 50.6 The same rules for Copilot and Cursor

- **Type:** demo
- **Code:** `AGENTS.md`, `.github/copilot-instructions.md`, `.github/instructions/tests.instructions.md`, `.cursor/rules/tests.mdc`, `rule-files.mmd`, `rules-in-practice.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One handbook, `AGENTS.md`, and three thin tool files that only point at it: Copilot's repository-wide
`.github/copilot-instructions.md`, a path-scoped `.github/instructions/tests.instructions.md` with
`applyTo: "**/*.spec.ts"`, and a Cursor rule `.cursor/rules/tests.mdc` with `description`, `globs` and
`alwaysApply: false`. `rule-files.mmd` draws the arrows. `rules-in-practice.spec.ts` is the test both tools should
write when the rules are followed.

## Commands on camera

```sh
python3 course/tools/verify-lesson.py course/lessons/50-06-the-same-rules-for-copilot-and-cursor
```

Real result of the verifier on 2026-12-12: `1 passed (1.5s)`, `VERIFY PASS`.

The same question asked in VS Code with Copilot and in Cursor is recorded live (Open).

## Deliberate failure

None.

## VERIFY

- Resolved on https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions
  (read 2026-12-12): `copilot-instructions.md` in `.github`; `NAME.instructions.md` with `applyTo: "glob"` (several
  globs comma-separated) and optional `excludeAgent`; `AGENTS.md` "stored anywhere within the repository", the
  nearest one wins.
- Resolved on https://docs.grok.com/build/agents-window/rules (read 2026-12-12; the page says "Grok Build"):
  "Project rules live in `.cursor/rules` as `.mdc` files"; frontmatter `description`, `globs`, `alwaysApply`; four
  rule types; AGENTS.md supported in the root and in subdirectories, nested files combined.
- Open: the product name (Cursor or Grok Build) on recording day.
- Open: the `globs` value is written unquoted, as on the docs page. Unquoted `**` is not valid strict YAML; check
  on recording day that the rule attaches to a `*.spec.ts` file.
- Open: these files sit in the lesson folder. Copilot reads `.github/...` at the repository root; for the live
  session copy them there (or open this folder as the workspace). Copilot prompt files are left out (UNVERIFIED).
- Open: both live sessions citing the rules.
