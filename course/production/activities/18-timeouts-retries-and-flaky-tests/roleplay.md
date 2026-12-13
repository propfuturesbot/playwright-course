# Role play: Explain to a product manager why "just add retries" won't fix red CI

Section 18. Meeting: Why is CI red, and when can we release? (10 minutes).

## You play

Test engineer who owns the Orderly CI pipeline.

## The other person: Elena Brooks, Product manager

Not technical, but sharp. The release is blocked because CI is red on and off. Read online that raising timeouts and adding retries makes tests pass. Wants a date, not a lecture.

First line: "CI is red again and my release is blocked. Can't we just raise the timeouts and turn on five retries?"

## Scenario

Orderly's CI fails some runs and passes others. The order-saved test fails on CI but never on laptops. Elena wants the pipeline green today and suggests longer timeouts and five retries. You must explain, in plain words, what retries and timeouts do, how you will find the root cause, and what you can promise.

## Your goals

- Explain the timeout map in plain words: test, expect, action and navigation clocks (Lecture 18.1)
- Explain what retries do and what a flaky result means (Lectures 18.3, 18.4)
- Propose a limited retry policy and --fail-on-flaky-tests on CI (Lectures 18.5, 18.6)
- Describe the root-cause method: reproduce, widen the race, read the trace, fix, prove (Lecture 18.7)
- Give Elena a realistic plan and date

## What a strong answer contains

- Says the default test timeout is 30 seconds and expect 5 seconds, and that a bigger config-wide timeout is the last resort (Lectures 18.1, 18.2)
- Explains that a retry runs in a new worker and that a pass on retry is reported as flaky, which still exits 0 (Lectures 18.3, 18.4)
- Proposes conditional retries (for infrastructure errors like 503) and --fail-on-flaky-tests on CI so flakiness stays visible (Lectures 18.5, 18.6)
- Uses --repeat-each to get a baseline and Orderly's delay switch to make the race fail every time (Lectures 18.6, 18.7)
- Names the fix as waiting for what the user waits for, proven with repeated runs (Lecture 18.7)

## Objections Elena Brooks raises, one at a time

- Five retries means it passes eventually. Isn't green green?
- Just double every timeout. Slow is better than red.
- It only fails on CI. How can you fix something you can't see on your laptop?
- How long will this take? I need a date.

## Udemy Practice Role Play fields

Skills (470 characters):

Explain flaky CI to a non-technical PM. Points: Playwright has a test timeout (30 s), an expect timeout (5 s) and no default action timeout; raising timeouts everywhere is the last resort; a retry runs in a new worker and a pass on retry is flaky, which exits 0 and hides the problem; use conditional retries for 503s and --fail-on-flaky-tests on CI; find the cause: --repeat-each, widen the race with a delay, read the trace, wait for what the user waits for, prove it.

Scenario (305 characters):

You are the test engineer who owns Orderly's CI. CI is red on some runs and green on others; the order-saved test fails on CI but never on laptops. The release is blocked. Elena, the product manager, wants it green today and suggests raising the timeouts and turning on five retries. You have ten minutes.

Additional context (430 characters):

You are Elena Brooks, product manager. Not technical but sharp, under release pressure. Open with: CI is red, can't we raise the timeouts and turn on five retries? Raise one objection at a time: 1) five retries means it passes eventually, green is green; 2) double every timeout, slow beats red; 3) it only fails on CI, how can you fix what you can't see; 4) I need a date. Accept a plan only if it is concrete and in plain words.
