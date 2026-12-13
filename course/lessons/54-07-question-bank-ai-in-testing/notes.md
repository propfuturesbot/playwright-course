# 54.7 Question bank: AI in testing

- **Type:** interview
- **Code:** `answers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Answers backed by the real files and pages of Part 10. An aria snapshot of Orderly's `/login` main area (the same
kind of role-and-name tree Playwright MCP gives an agent), matched for the email and password textboxes and the
"Sign in" button; vision mode is opt-in (`--caps=vision` in 47.3's `vision.mcp.json`). The healer card that
`init-agents` wrote (49.1) says to mark a test `test.fixme()` when it believes the test is right: the risk.
The 50.2 handbook: `CLAUDE.md` imports `@AGENTS.md`, which names `npm run check` and is far under 200 lines.
52.3's permissions deny the merge tool: a person still merges.

## Commands on camera

```sh
npx playwright test course/lessons/54-07-question-bank-ai-in-testing
```

Real result on 2026-12-13: `4 passed (1.1s)`. Logged: the first nine lines of the tree (`- main:`,
`- heading "Sign in" [level=1]`, the paragraph, the Email and Password textboxes, `- button "Sign in" [disabled]`),
the healer line `- If the error persists and you have high level of confidence that the test is correct, mark
this test as test.fixme()`, `AGENTS.md: 61 lines`, `denied: mcp__github__merge_pull_request`.

Run on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries in the config, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time.

## Deliberate failure

None.

## VERIFY

- Resolved: the files read exist in 47.3, 49.1, 50.2 and 52.3; the values are read at run time.
- Open: `ariaSnapshot()` shows the role tree; the MCP snapshot adds element refs (47.3), not shown here.
- Open: planner and generator outputs, rule file versus skill, and cost are answered in the film only.
