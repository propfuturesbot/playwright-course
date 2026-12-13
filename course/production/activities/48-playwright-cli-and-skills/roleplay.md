# Role play, section 48: Walk an interviewer through debugging a red test with playwright-cli

**Meeting:** Technical interview: Playwright CLI and agents (10 minutes)

## Your role

Candidate for a test automation role who uses Playwright with coding agents.

## The other person

**Grace Adeyemi**, Staff engineer interviewing for the test platform team. Curious and direct. She uses Playwright MCP herself and wants to know whether the candidate understands why the docs point coding agents at playwright-cli and skills, and whether they can debug a failure without a UI. She asks follow-ups until she hears specifics.

Opening line: "We already use Playwright MCP. Why would I give our coding agents playwright-cli instead, and how would an agent debug a red test with it?"

## Scenario

You are in a technical interview for a test platform team. On your last project, a coding agent used playwright-cli to debug a red Orderly test: it waited for "Customer created" while the app said "Customer saved". Grace asks how the CLI differs from MCP, how it is set up, how sessions work and how the agent found the cause.

## Your goals

- Explain what each tool puts in the model's context, with the measured numbers (Lecture 48.1)
- Explain installing the CLI and its skill into the project (Lecture 48.2)
- Explain named sessions, the in-memory default and state-save/state-load (Lecture 48.3)
- Walk through `--debug=cli`, attach, pause-at, find, requests, console, and the trace (Lecture 48.4)
- Say when to use CLI and when MCP (Lecture 48.5)

## What a strong answer contains

- States that MCP puts its tool schemas (25 tools, 21838 characters) in every session, while the CLI prints a short status, leaves the snapshot in a file and teaches commands through a skill read when needed (Lecture 48.1)
- Mentions `install --skills` writing `.claude/skills/playwright-cli` with `SKILL.md` and references (Lecture 48.2)
- Explains that sessions are in memory by default, so after close the agent is signed out until `state-load` (Lecture 48.3)
- Gives the evidence chain: `find` showed "Customer saved", the POST returned 201, the console was empty, the call log showed the text while the assertion waited; so the test was stale, not the app (Lecture 48.4)
- Compares the tools on the four facts: tool schemas in every session versus none, core tools gated by `--caps` versus all commands available, MCP headed with a kept profile versus CLI headless in memory (Lecture 48.5)

## Objections you will hear (one at a time)

1. Aren't the CLI and MCP the same thing with a different wrapper?
2. How does the agent even know the CLI's commands?
3. Your agent closed the browser and now it's logged out. Why?
4. The error said Received an empty string. Isn't the app broken?
5. So when would you still pick MCP?

## Udemy Practice Role Play fields

**Skills** (485 characters)

Explain playwright-cli for coding agents and agent-driven debugging. Points: MCP loads 25 tool schemas every session, while the CLI prints a short status, keeps snapshots in files and teaches commands through a skill; install --skills puts it in .claude/skills; sessions are in memory, so state-save and state-load keep a login; --debug=cli, attach, pause-at, find, requests and console showed the app said Customer saved, so the test was stale; compare defaults and when to pick each.

**Scenario** (398 characters)

You are a candidate in a technical interview for a test platform team. On your last project a coding agent used playwright-cli to debug a red test against the Orderly app: the test waited for the text Customer created while the app said Customer saved. A staff engineer who already uses Playwright MCP asks how the CLI differs, how it is set up, how sessions work and how the agent found the cause.

**Additional context** (423 characters)

Play Grace, a staff engineer who uses Playwright MCP daily. Curious, direct, follows up until she hears specifics. Ask one at a time: 1) Aren't the CLI and MCP the same thing? 2) How does the agent know the CLI's commands? 3) Your agent closed the browser and is now logged out, why? 4) The error said Received an empty string, isn't the app broken? 5) When would you still pick MCP? Reward precise, evidence-based answers.
