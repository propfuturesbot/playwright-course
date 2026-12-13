# 46.2 Context, rule files, tools and MCP in one picture

- **Type:** demo
- **Code:** `on-the-desk.spec.ts`, `course/lessons/_shared/mcp-client.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The agent's desk, measured in characters. Rule files: the course handbook from 50.2 (`CLAUDE.md`, which pulls in
`AGENTS.md` with one `@AGENTS.md` line) is 2576 characters loaded every session. Tools: Playwright MCP, started
over stdio by `_shared/mcp-client.ts` (a tiny JSON-RPC client, one message per line), lists 25 tools whose
schemas are 21838 characters. One page read back as text: Orderly's `/customers` signed in as the demo admin,
as an accessibility snapshot (`locator.ariaSnapshot()`), is 8424 characters. All of it shares one limited
context.

## Commands on camera

```sh
npx playwright test course/lessons/46-02-context-rule-files-tools-and-mcp-in-one-picture --project=chromium
```

Real result on 2026-12-13 (macOS, Orderly on port 4100, seed data):

```text
Running 3 tests using 1 worker
# Orderly Playwright course: rules for coding agents
rules: 2576 chars
  ✓  1 [chromium] › course/lessons/46-02-context-rule-files-tools-and-mcp-in-one-picture/on-the-desk.spec.ts:12:1 › rule files: loaded every session (2ms)
tools: 25 from Playwright MCP, 21838 chars
  ✓  2 [chromium] › course/lessons/46-02-context-rule-files-tools-and-mcp-in-one-picture/on-the-desk.spec.ts:23:1 › tools: every MCP schema (251ms)
- link "Skip to main content":
  - /url: "#main"
- banner:
  - link "Orderly":
    - /url: /dashboard
  - text: Demo Company
/customers: 8424 chars
  ✓  3 [chromium] › course/lessons/46-02-context-rule-files-tools-and-mcp-in-one-picture/on-the-desk.spec.ts:34:1 › one page, read back as text (174ms)
  3 passed (1.2s)
```

## Deliberate failure

None.

## VERIFY

- Resolved: `npx playwright mcp` (Playwright 1.66.0) answers `initialize` as server "Playwright" 1.66.0 and
  `tools/list` with 25 tools (same list as 47.4's core table).
- Resolved: `CLAUDE.md` imports with `@path` (https://code.claude.com/docs/en/memory); the handbook is 50.2's.
- Open: the browser snapshot an MCP tool returns carries refs (`[ref=e12]`), so it is a little longer than
  `ariaSnapshot()`; the number above is the test's own snapshot. Token counts are not measured here (51.7).
