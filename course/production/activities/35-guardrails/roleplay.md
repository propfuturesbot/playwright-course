# Role play: Defend the quality gates on test pull requests to a skeptical manager

**Section 35** · Weekly one-to-one: are the new gates worth it? · about 10 minutes

## Your role

The test engineer who added type-checking, lint rules and pull-request gates to the Orderly test repository.

## The other person

**Rachel Kim**, Engineering manager for the Orderly team. Cares about delivery speed. Five people and two coding agents now change the test code. She has heard complaints that the new checks slow pull requests down and wants to know if they are worth it.

## The scenario

You added a pre-commit hook and a pull-request gate to the Orderly test repository: type-check, lint with architecture rules, forbid-only, smoke tests, a review checklist and a docs check. Some teammates are annoyed. Your manager asks you to justify each gate or drop it.

## They open with

> Two people told me your new checks blocked their pull requests yesterday, and the tests were green. Why should a green test ever be blocked?

## Your goals

- Explain why a green test can still be wrong: no type-check in the runner, missing awaits (Lecture 35.1)
- Explain the three architecture rules and that they are lint, not opinions (Lecture 35.2)
- Describe the two checkpoints: quick checks before a commit, the full gate on every pull request (Lecture 35.3)
- Explain what the review checklist covers that tools cannot (Lecture 35.4)
- Explain how the docs are kept true by a check (Lecture 35.5)

## What a strong answer contains

- Says Playwright transforms TypeScript but does not type-check it, so `tsc --noEmit` is its own step, and `@typescript-eslint/no-floating-promises` catches a missing `await` that passed by luck (Lecture 35.1)
- Names the rules: no locators in specs, no `waitForTimeout`, no bare `page` in flows, each reported with file, line and reason (Lecture 35.2)
- Explains `forbidOnly: !!process.env.CI` and `--list --forbid-only` in the hook: a leftover `test.only` runs one test quietly on a laptop and stops the run on CI (Lecture 35.3)
- Gives an example a tool cannot judge: a weak `toHaveURL(/customers/)` that `/customers/new` already satisfies (Lecture 35.4)
- Keeps the gates proportionate: the hook runs in seconds, the slow smoke tests run on the pull request (Lecture 35.3)

## Objections to expect (one at a time)

1. The test passed. Who cares about a type error in a test?
2. Lint rules about where locators live sound like personal taste.
3. The hook makes every commit slower. Can't we just run everything on CI?
4. We review every pull request carefully anyway. Why the checklist?
5. Agents write half our tests now. Do these gates even apply to them?

## Udemy Practice Role Play fields

### Skills

Justify quality gates in a test codebase. Points: Playwright does not type-check, so run tsc --noEmit; no-floating-promises catches a missing await that passed by luck (35.1); architecture rules as lint: no locators in specs, no waitForTimeout, no bare page in flows (35.2); quick checks in pre-commit, the full gate on pull requests, forbidOnly on CI (35.3); a review checklist for what tools miss, like weak assertions (35.4); a docs check keeps docs true (35.5).

### Scenario

You are a test engineer on Orderly, a back-office web app. Five people and two coding agents change the test code. You added a pre-commit hook and a pull-request gate: type-check, lint with architecture rules, forbid-only, smoke tests, a review checklist and a docs check. Two teammates complained. Your engineering manager asks whether the gates are worth it.

### Additional context

Play Rachel Kim, engineering manager, focused on delivery speed, open to evidence. Open with: why block a pull request whose tests are green? Then raise one at a time: 1) Who cares about a type error in a test? 2) Locator rules sound like taste. 3) The hook slows commits, why not only CI? 4) We review carefully, why a checklist? 5) Do the gates apply to agents? Keep a gate only if the learner names what it catches.
