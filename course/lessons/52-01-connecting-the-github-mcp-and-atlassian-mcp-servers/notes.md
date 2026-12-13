# 52.1 Connecting the GitHub MCP and Atlassian MCP servers

- **Type:** demo
- **Code:** `mcp.json`
- **Playwright:** 1.66.0

Updated 2026-12-13: GitHub and Jira accounts now exist. This lecture has no workflow and nothing to run in CI: it is
a sign-in and a session that a person records locally. Nothing below has been run yet.

## What it demonstrates

`mcp.json` is the project MCP file with both servers, narrow from the start. GitHub: the remote server
`https://api.githubcopilot.com/mcp/` with the headers `X-MCP-Toolsets: repos,issues,pull_requests` and
`X-MCP-Readonly: true`, and the token taken from the person's environment as `${GITHUB_PAT}` (never written in the
file). Atlassian: the remote server `https://mcp.atlassian.com/v2/mcp`, which signs in with OAuth 2.1 in the browser
(`/mcp`), so no key is stored at all. The agent then lists the Jira story (text in 52.2 `story.md`) and the open pull
requests of this repository.

## What the person does (locally, once)

1. Jira: create the story from `../52-02-from-ticket-to-test-plan-to-pr/story.md` in the project `JIRA_PROJECT`.
2. GitHub: create a fine-grained personal access token for this repository only (Contents, Issues and Pull requests:
   read; for 52.2 later, Pull requests: write). Keep it in your shell, for example `export GITHUB_PAT=...` from a
   password manager, never in a file in the repository.
3. Copy `mcp.json` to `.mcp.json` at the repository root (do not commit that copy), or add the servers by command:

   ```sh
   claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp
   claude mcp add-json github '{"type":"http","url":"https://api.githubcopilot.com/mcp/","headers":{"Authorization":"Bearer '"$GITHUB_PAT"'","X-MCP-Toolsets":"repos,issues,pull_requests","X-MCP-Readonly":"true"}}'
   ```

   (Careful: `add-json` with `$GITHUB_PAT` writes the expanded token into Claude Code's local config; the
   `.mcp.json` route keeps `${GITHUB_PAT}` unexpanded.)
4. Start Claude Code in the repository, run `/mcp`, approve the project servers, and sign in to Atlassian in the
   browser that opens.
5. Ask: "List the open stories in <project key> and the open pull requests of this repository."

## Commands on camera

```sh
claude mcp list
```

then `/mcp` inside Claude Code. Real result: TODO: record the session (accounts blurred).

## Deliberate failure

None.

## VERIFY

- Resolved (github/github-mcp-server, `docs/remote-server.md` and `docs/installation-guides/install-claude.md`, read
  2026-12-13): remote URL `https://api.githubcopilot.com/mcp/`; optional headers `X-MCP-Toolsets` (comma-separated,
  unknown names silently ignored) and `X-MCP-Readonly`; Claude Code 2.1.1+ uses `claude mcp add-json` for HTTP
  servers with headers; `--scope project` writes `.mcp.json`.
- Resolved: the Atlassian URL and command from research/04 section 5E.
- Open: Atlassian MCP availability on Jira Free and Rovo credit use (UNVERIFIED); v1 tools move to v2 on
  2027-03-01. TestRail MCP is in open beta with no published endpoint: mentioned, not shown.
- Open: that Claude Code expands `${GITHUB_PAT}` inside `headers` of `.mcp.json` (Claude Code's MCP docs describe
  `${VAR}` expansion in `.mcp.json`); confirm in the session.

## Lesson spec for the code walk (added 2026-12-13)

Owner rule: every lecture shows real code and a real run. `mcp-file.spec.ts` checks `mcp.json` before anyone signs in: GitHub toolsets exactly `repos,issues,pull_requests` and `X-MCP-Readonly: true`; the token is the placeholder `Bearer ${GITHUB_PAT}` and no GitHub token pattern appears in the file; the Atlassian entry is only `type` and `url` (OAuth, no key).

Real result on 2026-12-13: `1 passed` per test, 3 in all, together with 42.4's spec (chromium).
