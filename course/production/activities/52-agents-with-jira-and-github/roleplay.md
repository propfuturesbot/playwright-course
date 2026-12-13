# Role play: Get security sign-off for a test agent with Jira and GitHub access

Section 52. Meeting: Security review: agent access to Jira and GitHub (10 minutes).

## Your role

Test engineer who wants to run the ticket-to-test-plan-to-pull-request flow with an agent connected to Jira and GitHub.

## Who you talk to

**Ingrid Solberg**, Security engineer who approves new integrations.

Calm, precise, thinks in terms of blast radius and least privilege. Has cleaned up after leaked tokens before. Will approve a narrow, well-argued setup and reject anything vague.

Opening line: "You want an AI agent with access to our Jira and our GitHub repository. Tell me exactly what it can do, and what stops it doing more."

## Scenario

You propose connecting a coding agent to the GitHub MCP server and the Atlassian MCP server so it can read a Jira story, write scenarios for a person to approve, write tests for the approved ones and open a draft pull request. Your files are mcp.json (servers and headers) and a Claude Code settings.json with allow, ask and deny rules. Ingrid must approve before anything connects.

## Your goals

1. Describe the flow and its approval points: story, scenarios a person approves, tests for approved rows only, draft PR a person reviews and merges (Lecture 52.2)
2. Explain how the GitHub server is narrowed: toolsets or an X-MCP-Tools allowlist, read-only to start, token from the environment as ${GITHUB_PAT} (Lectures 52.1, 52.3)
3. Explain Atlassian sign-in: OAuth 2.1 in the browser, no key stored (Lecture 52.1)
4. Walk through allow, ask and deny: merging, pushing to main, gh secret and reading .env are denied; pushing files, opening a PR and Jira tools ask first (Lecture 52.3)
5. Be honest about the limits: draft-only is not enforced by these files (Lecture 52.3)

## What a strong answer contains

- Names the approval points in the chain and says a person merges (Lectures 52.2, 52.3)
- States the token is never written in a file and warns that claude mcp add-json with $GITHUB_PAT stores the expanded token (Lecture 52.1)
- Lists at least three denied actions correctly (merge tool, gh pr merge, git push origin main, gh secret, Read(./.env)) (Lecture 52.3)
- Admits what the files cannot enforce (draft only) and how it is covered (prompt or handbook asks for draft, PR creation asks a person) (Lecture 52.3)
- Does not claim the test run itself calls Jira or GitHub: the ticket link is only an annotation (Lecture 52.2)

## Objections you will hear (one at a time)

1. Why does a test agent need write access to GitHub at all?
2. Where does the GitHub token live, and who can read it?
3. What stops the agent from merging its own pull request?
4. Can it create or close Jira tickets?
5. You say draft pull requests only. Show me where that is enforced.

## Udemy Practice Role Play fields

**Skills**

Explain a ticket-to-PR agent flow, its permissions and limits. Points: a person approves scenarios and merges; the GitHub MCP server is narrowed by toolsets or an X-MCP-Tools allowlist, read-only to start, token as ${GITHUB_PAT} never in a file; Atlassian signs in with OAuth, no key; settings deny merge, push to main, gh secret and .env, and ask before push or PR; draft-only is not enforced by the files.

**Scenario**

You are a test engineer proposing to connect a coding agent to the GitHub and Atlassian MCP servers. It reads a Jira story, writes scenarios a person approves, writes tests for approved rows and opens a draft PR. Your files: mcp.json with the servers and headers, and a settings.json with allow, ask and deny rules. A security engineer must approve before anything connects. You have 10 minutes.

**Additional context**

Play Ingrid, a calm security engineer who thinks in least privilege and has cleaned up leaked tokens. Ask one at a time: why does a test agent need write access; where does the token live; what stops it merging its own PR; can it create or close Jira tickets; where is draft-only enforced? Approve only a narrow setup; reward honesty about limits, reject vague answers.
