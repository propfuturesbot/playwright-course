# 47.6 Security notes: `browser_run_code_unsafe` and what is not a boundary

- **Type:** demo
- **Code:** `not-a-boundary.spec.ts`, `team-settings.json`, `course/lessons/_shared/mcp-client.ts`
- **Playwright:** 1.66.0 (`npx playwright mcp`)

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Three real facts about Playwright MCP 1.66.0, each from the running server. One: `browser_run_code_unsafe` is in
the default tool list, and its own description says it "executes arbitrary JavaScript in the Playwright server
process and is RCE-equivalent"; no `--help` flag removes it, so `team-settings.json` (Claude Code permissions)
denies `mcp__playwright__browser_run_code_unsafe` by name. Two: with `--allowed-origins=http://localhost:4100`
Orderly opens and example.com is refused with `net::ERR_BLOCKED_BY_CLIENT`, and `--help` says twice that the
origin lists do not serve as a security boundary. Three: with `--secrets` (a dotenv file holding Orderly's public
demo password) the agent types the name `ORDERLY_PASSWORD`, the server fills `process.env['ORDERLY_PASSWORD']`,
and reading the field back shows `<secret>ORDERLY_PASSWORD</secret>`, not the value. The test never calls
`browser_run_code_unsafe`.

## Commands on camera

```sh
npx playwright test course/lessons/47-06-security-notes-browser-run-code-unsafe-and-what-is-not-a-boundary --project=chromium
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 3 tests using 1 worker
Run a Playwright code snippet. Unsafe: executes arbitrary JavaScript in the Playwright server process and is RCE-equivalent.
  ✓  1 [chromium] › course/lessons/47-06-security-notes-browser-run-code-unsafe-and-what-is-not-a-boundary/not-a-boundary.spec.ts:9:1 › the unsafe tool is on by default (232ms)
Error: browserBackend.callTool: net::ERR_BLOCKED_BY_CLIENT at https://example.com/
"does not serve as a security boundary": 2 times in --help
  ✓  2 [chromium] › course/lessons/47-06-security-notes-browser-run-code-unsafe-and-what-is-not-a-boundary/not-a-boundary.spec.ts:27:1 › allowed origins: Orderly only (952ms)
await page.getByRole('textbox', { name: 'Password' }).fill(process.env['ORDERLY_PASSWORD']);
"<secret>ORDERLY_PASSWORD</secret>"
  ✓  3 [chromium] › course/lessons/47-06-security-notes-browser-run-code-unsafe-and-what-is-not-a-boundary/not-a-boundary.spec.ts:53:1 › secrets: the agent sees a name (1.2s)
  3 passed (3.1s)
```

## Deliberate failure

None.

## VERIFY

- Resolved: tool description and annotations (`destructiveHint: true`) from the real `tools/list`.
- Resolved: `--allowed-origins`, `--blocked-origins` help text "*does not* serve as a security boundary and
  *does not* affect redirects"; `--secrets` "path to a file containing secrets in the dotenv format".
- Resolved: Claude Code names MCP tools `mcp__<server>__<tool>` in permission rules; the server name
  `playwright` matches the course's `.mcp.json` (47.2).
- Open: the secret masking is a text replacement in responses: a convenience, not a guarantee (the README calls
  these conveniences). Not demonstrated further on purpose.
