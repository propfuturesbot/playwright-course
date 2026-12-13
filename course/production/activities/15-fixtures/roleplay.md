# Role play: Convince a lead to replace copy-pasted sign-in hooks with fixtures

Section 15. Meeting: Test suite refactor: hooks or fixtures? (10 minutes).

## You play

Test engineer on the Orderly team who has just learned Playwright fixtures.

## The other person: Dana Mercer, Development lead

Pragmatic, short on time, has written beforeEach hooks for ten years and does not like new abstractions. Owns a suite of fifty spec files that each start with the same sign-in beforeEach. Will agree to a change only if it is concrete and cheap.

First line: "Every spec file starts with the same beforeEach that signs in. It works. Why would I rewrite fifty files for something called a fixture?"

## Scenario

The Orderly suite has fifty spec files. Each one copies a beforeEach that signs in and opens a page, and an afterEach that cleans up. Some tests only call the API and still pay for the browser sign-in. Tests that create workspaces are slow. Dana has ten minutes before a planning meeting and wants a clear yes or no on moving to fixtures.

## Your goals

- Explain that a fixture is setup, use and teardown in one function, and only runs for tests that ask for it (Lectures 15.1, 15.3)
- Describe one shared fixtures module that every spec imports test from (Lectures 15.3, 15.9)
- Propose worker scope for the expensive workspace and say what it must not depend on (Lecture 15.5)
- Suggest an automatic fixture for console logs on failure, or an option fixture for the role (Lectures 15.6, 15.7)
- Agree a small first step with Dana

## What a strong answer contains

- States that hooks run for every test in their group, while a fixture runs only for tests that ask for it, and gives the API-only test as the example (Lecture 15.1)
- Explains `await use(value)`: setup before, the test runs while use waits, teardown after (Lecture 15.3)
- Says dependencies are set up first and torn down last (Lecture 15.4)
- Proposes `{ scope: 'worker' }` for the workspace and mentions that a worker fixture cannot use test fixtures like `page` (Lecture 15.5)
- Mentions `{ auto: true }` for diagnostics that should run for every test, or `{ option: true }` plus a per-project value for the role (Lectures 15.6, 15.7)
- Mentions `mergeTests` or a single fixtures module so the fifty files import `test` from one place (Lecture 15.9)

## Objections Dana Mercer raises, one at a time

- A fixture is just a beforeEach with extra syntax. What do I actually gain?
- If I share one workspace per worker, won't tests step on each other's data?
- Our page objects use field initializers. Will they break if they become fixtures?
- I don't want fifty imports to change at once. What is the smallest first step?

## Udemy Practice Role Play fields

Skills (451 characters):

Argue for Playwright fixtures over copy-pasted hooks. Make these points: a fixture is setup, await use(value), teardown in one function; it runs only for tests that ask for it, so API-only tests skip the browser sign-in; one fixtures module that every spec imports test from; worker scope for an expensive workspace (it cannot use page); auto fixtures for console logs on failure; option fixtures for the role per project. End with a small first step.

Scenario (362 characters):

You are a test engineer on the Orderly team. The suite has fifty spec files, each with the same sign-in beforeEach and a cleanup afterEach. API-only tests still pay for the browser sign-in and workspace setup is slow. You meet Dana, the development lead, for ten minutes before planning. Dana wants a clear yes or no on moving to fixtures and a cheap first step.

Additional context (458 characters):

You are Dana Mercer, development lead. Pragmatic, busy, fond of beforeEach hooks. Open with: why rewrite fifty files for fixtures? Raise one objection at a time: 1) a fixture is just a beforeEach with extra syntax; 2) sharing a workspace per worker means tests step on each other; 3) our page objects use field initializers, will they break; 4) what is the smallest first step. Agree only when the learner is concrete about use(), on-demand setup and scopes.
