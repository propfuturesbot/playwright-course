# 47.2 Installing Playwright MCP in VS Code and Claude Code

- **Type:** demo
- **Code:** `.mcp.json`, `first-call.spec.ts`
- **Playwright:** 1.66.0, `@playwright/mcp` pinned at 0.0.87

## What it demonstrates

Adding Playwright MCP to Claude Code and to VS Code with the documented commands, and confirming the agent can call
it with one prompt: "open Orderly and tell me the page title". `.mcp.json` is the project MCP file (copied to the
repository root on camera) with the server pinned to `@playwright/mcp@0.0.87` instead of `@latest`, because the
package is still 0.0.x and its flags change. `first-call.spec.ts` checks the answer the agent must give: the
sign-in page's title is "Sign in · Orderly".

## Commands on camera

```sh
claude mcp add --scope project playwright -- npx @playwright/mcp@0.0.87
code --add-mcp '{"name":"playwright","command":"npx","args":["@playwright/mcp@0.0.87"]}'
npx playwright test first-call.spec.ts
```

- `claude mcp add`, run on 2026-12-12 in an empty scratch repository (Claude Code 2.1.332), printed
  `Added stdio MCP server playwright with command: npx @playwright/mcp@0.0.87 to project config` and wrote a
  `.mcp.json` with `"mcpServers": { "playwright": { "type": "stdio", "command": "npx", "args":
  ["@playwright/mcp@0.0.87"], "env": {} } }`. The lesson file is the standard config from the docs, which is the
  same without `type` and `env`.
- The first tool call, made on 2026-12-12 against a local Orderly (port 4171, a scratch run) through the pinned
  server over stdio, headless: `browser_navigate { url: ".../login" }` returned
  `- Page Title: Sign in · Orderly`, with `await page.goto(...)` under "### Ran Playwright code".
- `python3 course/tools/verify-lesson.py` on this folder, 2026-12-12: `1 passed (800ms)`, `VERIFY PASS`
  (chromium, fresh Orderly on port 4100).
- `code` (the VS Code command line) is not installed on the machine that wrote this lesson, so `code --add-mcp`
  was not run. TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: the Claude Code command and the standard config are on https://playwright.dev/mcp/clients/claude-code
  and https://playwright.dev/mcp/installation (research/01 section 6). `--scope project` is from the Claude Code MCP
  docs (research/04 section 7), and the real run above shows the file it writes.
- Resolved: `@playwright/mcp` latest on npm is 0.0.87 (published 2026-12-10, checked 2026-12-12); its `--help` is
  identical to `npx playwright mcp --help` of Playwright 1.66.0 apart from `-V, --version`. Node.js on this
  machine: v22.23.5 (docs need Node.js 20 or newer).
- Resolved: `npx playwright mcp` runs on 1.66.0 (its `--help` printed "run the Playwright MCP server").
- Resolved: the default browser is the installed Chrome channel (`--browser` "possible values: chrome, firefox,
  webkit, msedge"); the persistent profile it created was named `mcp-chrome-<hash>`.
- Open: which file `code --add-mcp` writes today (`.mcp.json` with `mcpServers`, or `.vscode/mcp.json` with
  `servers`). Show the file the command really writes. TODO(recording).
- Open: the live agent sessions in VS Code (Copilot agent) and Claude Code with the headed browser on /login.
  TODO(recording).
- Open: on the recording machine, Claude Code may already have a user-scope `playwright` server; a project server
  of the same name needs approval in interactive sessions. Check `claude mcp get playwright` before recording.
