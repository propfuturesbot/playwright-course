# Role play: Walk an interviewer down your framework, one layer at a time

**Section 33** · Senior interview: framework deep dive · about 10 minutes

## Your role

A senior test engineer candidate who built the Orderly test framework.

## The other person

**Priya Nandakumar**, Test architect and interviewer at a fintech company. Hands-on, has reviewed many frameworks that looked good in a diagram and fell apart in code. Asks to see real fixtures and asks how things fail, not only how they work.

## The scenario

You are in a senior interview. The interviewer goes one level below the diagram: how fixtures give a test an isolated, signed-in state, how API types stay in sync with the service, how components handle timing, and why your locators are assigned in the constructor.

## They open with

> Your diagram looks nice. Now show me one test and take me down through every file it touches. Start with the fixture.

## Your goals

- Trace one test through fixtures, flow, page, component, client and builder (Lectures 33.6 to 33.10)
- Explain data isolation: a workspace per worker, reset before every test, auth per role (Lecture 33.9)
- Explain how API types stay in sync with the OpenAPI document (Lecture 33.3)
- Explain constructor-assigned locators and the 1.65 useDefineForClassFields change (Lecture 33.6)
- Explain how config is validated at start-up (Lecture 33.1)

## What a strong answer contains

- Describes fixtures as the wiring: small modules combined with `mergeTests`, one import per spec, lazy fixtures (Lecture 33.8)
- Describes the worker-scoped workspace fixture, the `{ auto: true }` reset with `POST /api/test/reset`, and per-role storage state under `playwright/.auth` (Lecture 33.9)
- Explains that a field initializer reading a constructor parameter property runs before the property is set and throws, so locators go in the constructor (Lecture 33.6)
- Explains that types are generated from `/api/openapi.json` and a renamed field fails `tsc` with TS2339 before any test runs (Lecture 33.3)
- Mentions that components solve their timing once with web-first assertions, for example the toast checked with `toBeVisible` and then `toBeHidden` (Lecture 33.5)

## Objections to expect (one at a time)

1. Why not just log in through the UI in a beforeEach? It is simpler.
2. A workspace per test would be even more isolated. Why per worker?
3. Why not write the locators as class fields? It is shorter.
4. What happens when the backend renames a field and nobody tells you?
5. Your flows don't assert anything. Isn't that hiding failures?

## Udemy Practice Role Play fields

### Skills

Explain how each framework layer is built. Points: env validated at start-up, naming variables, never values (33.1); API client sets baseURL and token once, returns status and body (33.2); types from OpenAPI, a renamed field fails tsc (33.3); locators assigned in the constructor because of the 1.65 class-field change (33.6); flows wrap steps in test.step and assert nothing (33.7); mergeTests wires fixtures (33.8); a workspace per worker, reset before each test, auth per role (33.9).

### Scenario

You are a senior test engineer candidate. You built the test framework for Orderly, a back-office web app with customers and orders. The interviewer has seen your layer diagram and now wants to go one level deeper: real fixtures, data isolation, typed API clients and page objects. Answer with the files of your Orderly framework.

### Additional context

Play Priya Nandakumar, test architect, hands-on, distrusts frameworks that only look good in diagrams. Ask the learner to walk one test down through its files, starting with the fixture. Then raise one at a time: 1) Why not log in through the UI in beforeEach? 2) Why a workspace per worker, not per test? 3) Why not locators as class fields? 4) What if the backend renames a field? 5) Flows assert nothing, is that hiding failures?
