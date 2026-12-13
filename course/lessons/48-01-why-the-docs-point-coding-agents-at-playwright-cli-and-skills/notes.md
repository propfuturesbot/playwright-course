# 48.1 Why the docs point coding agents at `playwright-cli` and skills

- **Type:** demo
- **Code:** `what-lands-in-context.spec.ts`, `course/lessons/_shared/mcp-client.ts`
- **Playwright:** 1.66.0 (`npx playwright mcp`, `npx playwright cli`)

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

What each tool puts in front of the model, measured. MCP: the server's `tools/list` answer, 25 tool schemas,
21838 characters, which an MCP client gives the model in every session. CLI: `npx playwright cli -s=lesson open
http://localhost:4100/login --browser=chromium` prints a 284-character status (the code it ran, the page URL and
title, a link to a snapshot file); the snapshot itself (3603 characters) waits in the file. The skill:
`SKILL.md` for `playwright-cli` ships inside `playwright-core` (16873 characters, name and description in its
header); the agent opens it when it needs the commands. The CLI here is the one built into Playwright 1.66.0
(`npx playwright cli`), so the recorder needs no network install.

## Commands on camera

```sh
npx playwright test course/lessons/48-01-why-the-docs-point-coding-agents-at-playwright-cli-and-skills --project=chromium
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 3 tests using 1 worker
MCP tools: 25 schemas, 21838 chars
  ✓  1 [chromium] › course/lessons/48-01-why-the-docs-point-coding-agents-at-playwright-cli-and-skills/what-lands-in-context.spec.ts:10:1 › MCP: every tool schema, every session (266ms)
### Browser `lesson` opened with pid 89257.
### Ran Playwright code
```js
await page.goto('http://localhost:4100/login');
```
### Page
- Page URL: http://localhost:4100/login
- Page Title: Sign in · Orderly
### Snapshot
- [Snapshot](.playwright-cli/page-2026-12-13T15-56-20-455Z.yml)
CLI status: 284 chars
snapshot file: 3603 chars, not printed
  ✓  2 [chromium] › course/lessons/48-01-why-the-docs-point-coding-agents-at-playwright-cli-and-skills/what-lands-in-context.spec.ts:19:1 › CLI: a short status and a file link (1.2s)
---
name: playwright-cli
description: Automate browser interactions, test web pages and work with Playwright tests.
SKILL.md: 16873 chars, read when needed
  ✓  3 [chromium] › course/lessons/48-01-why-the-docs-point-coding-agents-at-playwright-cli-and-skills/what-lands-in-context.spec.ts:38:1 › the skill: a manual on the shelf (1ms)
  3 passed (2.2s)
```

## Deliberate failure

None.

## VERIFY

- Resolved: `npx playwright cli --help` (1.66.0) "run playwright mcp commands from terminal", with the agent skill
  path in `playwright-core/lib/tools/skills/playwright-cli/SKILL.md`.
- Resolved: in 1.66.0 MCP's `browser_navigate` also links its snapshot to a file (47.1); the difference measured
  here is the tool schemas MCP adds to every session. Token counts of real sessions: 51.7.
- Open: the README sentence on coding agents and CLI plus skills, captured on recording day.
