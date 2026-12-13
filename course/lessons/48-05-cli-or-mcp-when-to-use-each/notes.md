# 48.5 CLI or MCP: when to use each

- **Type:** demo
- **Code:** `side-by-side.spec.ts`, `course/lessons/_shared/mcp-client.ts`
- **Playwright:** 1.66.0 (`npx playwright mcp`, `npx playwright cli`)

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The four facts, read from the tools themselves, on the same task: opening Orderly's `/login`.
Defaults (facts 2 and 3) from each tool's own help: MCP's `--headless` is "headed by default" and `--isolated`
"keep the browser profile in memory, do not save it to disk" (so the default profile is kept on disk); the CLI's
`open` has `--headed` and `--persistent` (so it is headless and in memory unless asked). Token cost and gating
(facts 1 and 4): MCP lists 25 core tools whose schemas are 21838 characters, and `--caps=vision,pdf,devtools`
brings it to 45; its `browser_navigate` to `/login` answers 239 characters. The CLI help lists 100 commands, all
available, with no schemas in the session; its `open` answers 283 characters. The test's MCP client
(`_shared/mcp-client.ts`) starts MCP with `--headless --isolated` so it can run on a server: the opposite of the
defaults printed in the first test.

## Commands on camera

```sh
npx playwright test course/lessons/48-05-cli-or-mcp-when-to-use-each --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 3 tests using 1 worker
MCP --headless: run browser in headless mode, headed by default
MCP --isolated: keep the browser profile in memory, do not save it to disk.
CLI --headed: run browser in headed mode
CLI --persistent: use persistent browser profile
  ✓  1 [chromium] › …/side-by-side.spec.ts:14:1 › defaults: headed or headless, kept or not (442ms)
MCP: 25 tools, 21838 chars of schemas
MCP open /login: 239 chars back
with --caps: 45 tools
  ✓  2 [chromium] › …/side-by-side.spec.ts:30:1 › MCP: core tools first, more on request (882ms)
CLI: 100 commands, no schemas
CLI open /login: 283 chars back
  ✓  3 [chromium] › …/side-by-side.spec.ts:47:1 › CLI: every command, a short answer (1.2s)
  3 passed (3.2s)
```

## Deliberate failure

None.

## VERIFY

- Resolved: the help texts above are Playwright 1.66.0's (`npx playwright mcp --help`, `npx playwright cli open
  --help`); `--caps` possible values: vision, pdf, devtools.
- Resolved: the two answers to "open /login" are close in size; the cost difference measured here is the 21838
  characters of tool schemas MCP puts in every session (as in 48.1). Token counts of real sessions: 51.7.
- Open: headed MCP and headless CLI sessions side by side with usage figures (outline "Real on screen").
