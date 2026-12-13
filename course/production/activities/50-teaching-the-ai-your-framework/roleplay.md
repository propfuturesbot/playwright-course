# Role play: Convince a staff engineer that rule files and skills are worth keeping

Section 50. Meeting: Tooling review: agent rule files (10 minutes).

## Your role

Test engineer who wrote the Orderly repo's AGENTS.md handbook, the thin Copilot and Cursor rule files, and six skills.

## Who you talk to

**Tomasz Weller**, Staff engineer, owns the repo's tooling and CI.

Sceptical of anything that looks like AI process overhead. Has seen documentation rot many times. Respects checks that run in CI more than prose. Direct, a little impatient, fair when shown evidence.

Opening line: "I see AGENTS.md, CLAUDE.md, a Copilot file, a Cursor file and six skills. Why do we need all of this to write a few tests?"

## Scenario

Your pull request adds the Orderly handbook (AGENTS.md), a two-line CLAUDE.md that imports it, thin Copilot and Cursor files that point at it, six skills (explore-app, write-test, add-page-object, review-test, triage-failure, map-framework) and a script that lints the handbook. Tomasz must approve it. He thinks one big prompt would do and that the files will go stale.

## Your goals

1. Explain one source of rules: AGENTS.md holds them, CLAUDE.md imports it with @AGENTS.md, the Copilot and Cursor files only point at it (Lectures 50.1, 50.6)
2. Say what belongs in the handbook (commands, layers with a must-not, rules next to their check, definition of done, facts that are easy to get wrong) (Lecture 50.2)
3. Explain a skill as a task recipe: a description that tells the agent when to use it, numbered steps, a hard stop (Lectures 50.3, 50.4)
4. Show how the files are kept from going stale: lint-rules.mjs fails on a script or path that does not exist (Lecture 50.7)
5. Offer the with-and-without comparison as the way to prove the files help (Lecture 50.8)

## What a strong answer contains

- States that CLAUDE.md holds no rules and imports @AGENTS.md, so there is one text (Lectures 50.1, 50.2)
- Gives a concrete fact from the handbook, such as a viewer sees "Delete customer" but the API answers 403 (Lecture 50.2)
- Names at least one skill's hard stop, for example explore-app may not write tests, add-page-object stops on an element with no role, label or test id (Lecture 50.4)
- Uses the review-test example: the drag test passed 3 of 3 with a slow failing save, and the fix waits for the save and reloads (Lecture 50.5)
- Describes lint-rules.mjs: prints file:line and exits 1 for a missing npm script or path (Lecture 50.7)

## Objections you will hear (one at a time)

1. Why not one long prompt we paste each time?
2. Four rule files means four places to update.
3. Skills are just documentation with a fancy name.
4. Docs always go stale. Who notices when a command is renamed?
5. How do you know any of this makes the agent's code better?

## Udemy Practice Role Play fields

**Skills**

Explain rule files and skills as a system a team can maintain. Points: AGENTS.md holds the rules; CLAUDE.md imports it with @AGENTS.md; Copilot and Cursor files only point at it. The handbook holds commands, layers, rules with their checks, done, and facts agents get wrong. A skill has a description, steps and a hard stop. lint-rules.mjs fails on a stale script or path. Prove value with the same prompt run with and without the files.

**Scenario**

You are the test engineer who added the Orderly handbook (AGENTS.md), a CLAUDE.md that imports it, thin Copilot and Cursor files, six skills and a script that lints the handbook. A staff engineer who owns the repo's tooling must approve your pull request. He thinks one long prompt would do and that the files will rot. You have 10 minutes.

**Additional context**

Play Tomasz, a staff engineer, sceptical of AI process overhead, who trusts CI checks more than prose. Raise one at a time: why not one long prompt; four rule files means four places to update; skills are just docs; docs go stale, who notices a renamed command; how do you know this makes agent code better? Approve only if the answers are concrete and name a check.
