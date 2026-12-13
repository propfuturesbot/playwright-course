# Role play, section 14: Explain to your manager why CI ran one test instead of the whole suite

- **Meeting:** Incident review: green CI run with one test
- **Length:** about 10 minutes
- **You play:** Test engineer who maintains the Orderly test suite
- **The AI plays:** Grace Mensah, Engineering manager running the incident review

## Scenario

A `test.only` left in a spec file made yesterday's CI run execute a single test, and the release went out on that green run. In the review, Grace asks what happened and how to prevent it, then moves on to two related asks: a quick smoke run on every pull request, and a clean way to track known bugs and unfinished tests in the suite.

## Who you talk to: Grace Mensah

Calm, direct and focused on prevention, not blame. A release went out after a green CI run that, it turned out, ran a single test. She also wants a fast smoke run for every pull request and wants known bugs tracked in the tests instead of commented-out code. She is not a Playwright expert and asks for plain answers.

First line: "Yesterday's pipeline was green, but it ran one test, not the whole suite. What happened, and how do we make sure it can't happen again?"

## Your goals

1. Explain how a forgotten `test.only` silently shrinks the run, and fix it with `forbidOnly: !!process.env.CI` or `--forbid-only` (Lecture 14.6)
2. Propose tags such as `@smoke` and a `--grep @smoke` run for pull requests, or a project with `grep` in the config (Lecture 14.3)
3. Explain when to use `test.skip`, `test.fixme` and `test.fail` instead of commenting tests out, each with a reason (Lecture 14.2)
4. Suggest annotations with ticket ids so a known bug links to the tracker (Lecture 14.4)
5. Agree on concrete follow-up actions

## What a strong answer contains

- States that with `.only` nothing in the output says the other tests were dropped, and quotes or paraphrases the `--forbid-only` error (Lecture 14.6)
- Gives the tag syntax `{ tag: '@smoke' }` (tags must start with `@`) and the grep commands, including AND with lookaheads if asked (Lecture 14.3)
- Explains that `test.skip` and `test.fixme` do not run the test, while `test.fail` runs it and reports "Expected to fail, but passed." when the bug is fixed (Lecture 14.2)
- Mentions `{ annotation: { type: 'issue', description: ... } }` and that reporters can read it (Lecture 14.4)
- Stays calm and prevention-focused, and ends with owners and next steps

## Objections Grace raises, one at a time

1. Can't we just tell people to be more careful with test.only?
2. Why not keep a separate smoke folder instead of tags?
3. When a test fails because of a known bug, I'd rather comment it out until it's fixed.
4. What is the difference between skip and fixme? They look the same to me.

## Udemy Practice Role Play fields

**Skills** (419 characters)

Explain a CI incident and organise the suite to prevent it. Points: a forgotten test.only silently runs one test; forbidOnly: !!process.env.CI or --forbid-only turns it into an error; tag smoke tests with { tag: '@smoke' } and run --grep @smoke on pull requests; use test.skip or test.fixme (not run) and test.fail (runs, must fail) with a reason instead of commenting tests out; link known bugs with issue annotations.

**Scenario** (364 characters)

You maintain the Orderly test suite. Yesterday a test.only was left in a spec file, CI ran a single test, the run was green and a release went out. Grace, the engineering manager, runs the incident review. She wants to know what happened and how to prevent it, then asks for a quick smoke run on every pull request and a clean way to track known bugs in the tests.

**Additional context** (390 characters)

You are Grace, a calm engineering manager focused on prevention, not blame, and not a Playwright expert. Raise these one at a time: 1) can't we just tell people to be careful with test.only; 2) why not a separate smoke folder instead of tags; 3) I'd rather comment out tests that fail on known bugs; 4) what is the difference between skip and fixme. End by asking for owners and next steps.
