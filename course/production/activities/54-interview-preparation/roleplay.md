# Role play: Mock interview: senior Playwright test engineer

Section 54. Meeting: Final round: senior test automation engineer (15 minutes).

## Your role

Candidate for a senior test automation engineer role, who built a Playwright framework and the Orderly capstone suite.

## Who you talk to

**Helen Achterberg**, Head of quality engineering, the hiring manager.

Has run hundreds of technical interviews. Friendly but probing: every answer gets one follow-up asking for a concrete example or a number. Marks down outdated advice (waitForTimeout, .first() to silence strict mode, caching browsers) and vague claims about AI.

Opening line: "Thanks for coming in. Let's start simple: walk me through your Playwright framework in about two minutes."

## Scenario

Final interview round for a senior test automation role. The hiring manager covers the framework tour, locators and waiting, fixtures and the runner, CI and flaky tests, API testing and AI in testing, with one follow-up per answer. The candidate answers from what they built on Orderly in the course.

## Your goals

1. Give a two-minute framework tour: layers, fixtures, page objects with locators in the constructor, what each layer must not do (Lectures 54.5, 54.8)
2. Answer locator and waiting questions with current practice: role first, strict mode fixed with filter not .first(), web-first assertions, default 30 s and 5 s timeouts (Lectures 54.1, 54.2)
3. Explain fixtures, worker scope and what happens on a retry (new worker, flaky) (Lecture 54.3)
4. Answer CI and API questions with specifics: !cancelled() on the upload, params kept in 1.65+, 409/412/422 negative cases (Lectures 54.4, 54.6)
5. Talk about AI honestly: what the healer can hide, the handbook, a person still merges (Lecture 54.7)

## What a strong answer contains

- Answers are short, structured and backed by an example from Orderly (Lecture 54.8)
- Says .first() is the wrong fix for strict mode and names filter({ hasText }) (Lecture 54.2)
- States the failed-test-discards-worker behaviour and the flaky label correctly (Lecture 54.3)
- Gives correct CI facts: upload with if: ${{ !cancelled() }}, no browser caching, trace on-first-retry (Lecture 54.6)
- Names a real limit of AI tools (healer test.fixme() can hide a failure; merge tool denied) (Lecture 54.7)

## Objections you will hear (one at a time)

1. You said role-based locators. What do you do when the strict mode check complains?
2. A test fails once in twenty runs. Walk me through what you do.
3. Why not just add retries everywhere?
4. How would you test that a stale update is refused by the API?
5. Everyone says they use AI. What did an agent get wrong for you, and how did you catch it?

## Udemy Practice Role Play fields

**Skills**

Answer senior Playwright interview questions with specifics. Points: a two-minute framework tour (layers, fixtures, page objects); strict mode fixed with filter, not .first(); web-first assertions; 30 s test and 5 s expect timeouts; a failed test discards its worker and a retry pass is flaky; upload reports with !cancelled(); params are added to the query since 1.65; If-Match gives 412; AI limits: healer fixme skips, a person merges.

**Scenario**

You are a candidate in the final round for a senior test automation engineer role. You built a Playwright framework and a capstone suite against a demo shop app, Orderly. The hiring manager asks for a framework tour, then probes locators and waiting, fixtures and the runner, CI and flaky tests, API testing and AI in testing. Each answer gets one follow-up. 15 minutes.

**Additional context**

Play Helen, head of quality engineering and hiring manager. Friendly but probing; follow every answer with one request for an example or a number. Ask one at a time: strict mode fix; a test failing once in twenty runs; why not retries everywhere; testing a stale update; what an AI agent got wrong and how it was caught. Mark down waitForTimeout, .first() fixes, browser caching and vague AI claims.
