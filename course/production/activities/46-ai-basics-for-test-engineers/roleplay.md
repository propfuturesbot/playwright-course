# Role play, section 46: Explain why a green AI-written test still needs a human review

**Meeting:** AI-written tests: what we hand over and what we keep (10 minutes)

## Your role

Test engineer on the Orderly team, responsible for test quality and the review checklist.

## The other person

**Arjun Mehta**, Development lead who just gave the team a coding agent. Enthusiastic about AI, measured on delivery speed. He has seen the agent write ten passing tests in an hour and wants them merged without review. He is not hostile; he just thinks green means done.

Opening line: "The agent wrote ten Orderly tests this morning and all of them pass. Why are they still waiting for your review? Green is green."

## Scenario

Orderly's team started using a coding agent for tests. Its first batch passes in CI. One test sleeps three seconds before checking the dashboard, and another was first written against a table name the page does not have. Arjun wants to merge without review. You explain what the agent is, what it can see, where it helps and why green is not proof.

## Your goals

- Explain in plain words what a coding agent is: a model plus a read, act, check loop (Lecture 46.1)
- Explain context: rules, tool schemas and page text share one limited space (Lecture 46.2)
- Show with the dashboard example why a passing, lint-clean test can still be wrong (Lecture 46.3)
- Propose what to hand to the agent and what a person keeps (Lecture 46.3)

## What a strong answer contains

- Says the agent knows nothing about Orderly until it reads it, and that a plausible guess ("Customer list") matched 0 tables while the real caption is "Customers" (Lecture 46.1)
- Explains that rule files, MCP tool schemas and page snapshots all land in one limited context, with the measured sizes as an example, so what is loaded matters (Lecture 46.2)
- Explains the sleeping draft: green, 0 ESLint warnings because `no-wait-for-timeout` does not see a `setTimeout` sleep, and the table appears before the report is ready, so only a reviewer catches it (Lecture 46.3)
- Gives the fix pattern: wait for the app's own signal (`report-status` reading Ready), never a fixed wait (Lecture 46.3)
- Ends with a workable rule, such as the agent drafts and a person reviews against the checklist before merge

## Objections you will hear (one at a time)

1. If it passes in CI, what exactly is wrong with it?
2. We have ESLint. Wouldn't the linter catch bad waits?
3. The agent has read the whole internet. Surely it knows what our page looks like?
4. Just give it more instructions and more tools, then it won't make mistakes.
5. So you want to slow us down by reviewing everything?

## Udemy Practice Role Play fields

**Skills** (470 characters)

Explain why AI-written tests need review. Points: a coding agent is a model with a read, act, check loop and knows nothing about the app until it reads it (a guessed table name matched nothing); rules, tool schemas and page text share one limited context; a draft that sleeps 3 seconds passed and ESLint was silent, because the rule only catches waitForTimeout by name; the fix waits for the app's own Ready signal; agree what the agent drafts and what a person reviews.

**Scenario** (390 characters)

You are a test engineer on the Orderly team. The team just started using a coding agent, and its first ten Playwright tests pass in CI. One of them sleeps three seconds before checking the dashboard, and another was first written against a table name the page does not have. The development lead wants to merge them without review. You meet to agree how AI-written tests get into the suite.

**Additional context** (411 characters)

Play Arjun, a development lead excited about AI and measured on speed. Friendly, believes green means done. Raise one at a time: 1) It passes in CI, what is wrong with it? 2) Wouldn't ESLint catch bad waits? 3) It has read the whole internet, surely it knows our page? 4) Give it more instructions and tools and it won't make mistakes. 5) So you want to slow us down? Accept a concrete review rule with reasons.
