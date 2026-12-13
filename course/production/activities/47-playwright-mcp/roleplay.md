# Role play, section 47: Get the security lead's approval for Playwright MCP on the team

**Meeting:** Security review: Playwright MCP for test agents (10 minutes)

## Your role

Test engineer proposing Playwright MCP for the Orderly team's coding agents.

## The other person

**Tomasz Lindqvist**, Application security lead. Careful, technical and polite. He has read that MCP servers can run code and wants to know exactly what the agent can see and do, what is switched on by default, and what stops it leaving the test app. He will not approve vague answers.

Opening line: "You want to give our coding agents a browser through Playwright MCP. Before I sign anything: what can the agent actually see and do, and what stops it doing more?"

## Scenario

You want the team's coding agents to explore Orderly through Playwright MCP and write scenario lists. Tomasz must approve any new tool that drives a browser. You walk him through how the agent sees the page, which tools are on by default, how sessions and logins are kept apart, and which settings are and are not security boundaries.

## Your goals

- Explain how the agent sees and acts: snapshots, refs, and vision mode only when needed (Lectures 47.1, 47.3)
- Explain the default tools and how `--caps` opens extra groups one at a time (Lecture 47.4)
- Explain profile modes for parallel agents and logins (Lecture 47.5)
- Be honest about `browser_run_code_unsafe`, origin lists and `--secrets` (Lecture 47.6)
- Propose a concrete configuration: pinned version, minimal caps, isolated sessions, the unsafe tool denied (Lectures 47.2, 47.6)

## What a strong answer contains

- Explains that the agent reads accessibility snapshots with refs and acts by ref, and that refs go stale when the page changes (Lectures 47.1, 47.3)
- States there are 25 core tools by default and that groups such as network or vision are added with `--caps` only when needed (Lecture 47.4)
- Explains that the default persistent profile is held by one browser and that parallel agents use `--isolated` with their own storage state files (Lecture 47.5)
- Says plainly that `browser_run_code_unsafe` is on by default and described as RCE-equivalent, so it is denied by name in Claude Code permissions; that origin lists are not a security boundary; and that `--secrets` shows the agent a name, not the value, a convenience rather than a guarantee (Lecture 47.6)
- Recommends pinning `@playwright/mcp` to a version because the 0.0.x flags change (Lecture 47.2)

## Objections you will hear (one at a time)

1. Does the agent see screenshots of our app, or what exactly?
2. Is everything switched on by default?
3. I read the server can run arbitrary code. Is that true?
4. You restrict it to localhost:4100. So it can't reach anything else, right?
5. What about passwords? Will the model see them?

## Udemy Practice Role Play fields

**Skills** (475 characters)

Get security approval for Playwright MCP. Points: the agent reads accessibility snapshots with refs and acts by ref, using vision mode only for things like a canvas; 25 core tools by default, extra groups only via --caps; parallel agents use --isolated with their own storage state; browser_run_code_unsafe is on by default and RCE-equivalent, so deny it by name; --allowed-origins is not a security boundary; --secrets shows the model a name, not the value; pin the version.

**Scenario** (383 characters)

You are a test engineer who wants the Orderly team's coding agents to explore the app through Playwright MCP and write scenario lists. The application security lead must approve any new tool that drives a browser. In a short review you explain what the agent sees and can do, what is on by default, how sessions are kept apart, and which settings are and are not security boundaries.

**Additional context** (417 characters)

Play Tomasz, the application security lead: careful, technical, polite, rejects vague answers. Raise one at a time: 1) Does the agent see screenshots of our app, or what? 2) Is everything switched on by default? 3) I read the server can run arbitrary code, true? 4) You limit it to localhost:4100, so it can't reach anything else, right? 5) Will the model see passwords? Approve only a concrete, honest configuration.
