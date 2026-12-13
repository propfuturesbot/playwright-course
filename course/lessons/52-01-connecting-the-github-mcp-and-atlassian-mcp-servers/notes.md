# 52.1 Connecting the GitHub MCP and Atlassian MCP servers

- **Type:** demo
- **Code:** `.github/workflows/ci.yml`
- **Playwright:** 1.66.0

## What it demonstrates

NOT DONE. The lecture is a sign-in and a session: it needs a Jira site with an Orderly project and one story, a
GitHub account with the course's framework repository, an OAuth sign-in to the Atlassian server and a token or
sign-in for the GitHub server. None of those accounts are available in this session, and the project MCP file
cannot be shown working without them. `.github/workflows/ci.yml` is named only as the repository the agent will
list pull requests of.

## Commands on camera

Planned (from the outline and research/04 section 7), not run here:

```sh
claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp
```

then `/mcp` in Claude Code to sign in.

## Deliberate failure

None.

## VERIFY

- Resolved (github.com/github/github-mcp-server README, read 2026-12-12): the remote server URL is
  `https://api.githubcopilot.com/mcp/`; the local Docker server takes `GITHUB_TOOLSETS` (example
  `"repos,issues,pull_requests,actions,code_security"`) and a `--read-only` flag ("write tools are skipped if
  `--read-only` is set"). The README points to its Remote Server Documentation for toolsets on the remote server;
  that page was not read, so no remote toolset header is named here.
- Open: create the Jira site and story (text in 52.2 `story.md`), sign in to both servers, write the project
  `.mcp.json` with the narrowest toolsets that the real servers accept, and record the agent listing the story and
  the open pull requests. Atlassian MCP availability on Jira Free and Rovo credit use are UNVERIFIED.
