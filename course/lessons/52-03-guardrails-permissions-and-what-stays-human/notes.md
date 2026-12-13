# 52.3 Guardrails, permissions and what stays human

- **Type:** demo
- **Code:** `mcp.json`, `settings.json`, `policy.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's agent policy written as two files and checked by a test. `mcp.json` gives the GitHub MCP server a tool
allowlist with the `X-MCP-Tools` header: read files, issues and pull requests, create a branch, push files and
open a pull request; `merge_pull_request` and `issue_write` (create, update or close issues) are not on it.
`settings.json` is a Claude Code permissions block (copy it to `.claude/settings.json`): read tools and the test
commands are allowed; pushing files, opening a pull request and every Atlassian (Jira) tool ask a person first;
merging (MCP tool and `gh pr merge`), pushing to `main`, `gh secret` and reading `.env` are denied. The token
is the placeholder `${GITHUB_PAT}`, never a value. `policy.spec.ts` checks all of that before any session.

## Commands on camera

```sh
npx playwright test course/lessons/52-03-guardrails-permissions-and-what-stays-human
```

Real result on 2026-12-13: `4 passed (235ms)`, with the logged lines `GitHub tools: 7`,
`denied: mcp__github__merge_pull_request | Bash(gh pr merge:*) | Bash(git push origin main:*) | Bash(gh secret:*) | Read(./.env)`
and `asks first: mcp__github__push_files | mcp__github__create_pull_request | mcp__atlassian`. Run on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries in the config, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time.

## Deliberate failure

None.

## VERIFY

- Resolved (github/github-mcp-server README and docs/remote-server.md, read 2026-12-13): the remote header
  `X-MCP-Tools` takes a comma-separated tool list; tool names `get_file_contents`, `issue_read`,
  `pull_request_read`, `list_pull_requests`, `create_branch`, `push_files`, `create_pull_request` (with a
  `draft` input), `merge_pull_request`, `issue_write` (create or update an issue).
- Resolved: Claude Code permission rules `allow` / `ask` / `deny`, `Bash(prefix:*)`, `Read(path)`, and
  `mcp__<server>` / `mcp__<server>__<tool>` names.
- Open: "draft only" is not enforceable by these files (the agent's prompt or handbook asks for `draft: true`, and
  the pull request asks a person first). Atlassian tool names are not listed, so the whole server asks first.
- Open: Copilot cloud agent plan tiers and its built-in Playwright server's localhost limit stay UNVERIFIED (outline).
