# Role play, section 38: Push back on "just add more retries" when the build is red

**Meeting:** Unblocking the red nightly build (10 minutes)

**You play:** Test engineer on call for the red Playwright build

**You talk to:** Tom Reyes, Senior developer and tech lead

## Scenario

The nightly Playwright run on CI has four red tests: an Export CSV test that times out, two tests that create the same customer and one gets 409, a due-date test that passes in one time zone and fails in another, and an order total that is half of what it should be. Tom wants retries and skips. The learner triages each failure into a bucket, uses the trace, and proposes a written flaky-test policy instead.

## The character

Fast, impatient, wants the release unblocked. The nightly Playwright run has been red for two days with four failures. His fix is to set retries to 3, mark anything red as skip, and move on. He thinks tests that pass locally and fail in CI are always the CI's fault.

First line: "The build has been red for two days. Set retries to 3 and skip whatever is still red. They all pass on my laptop anyway."

## Your goals

- Sort the failures into the four buckets: app bug, test bug, flaky, environment (Lecture 38.1, Lecture 38.8)
- Explain why retries do not fix a data collision: the retry gets 409 again (Lecture 38.8)
- Explain the time zone failure: the expected date is formatted in the test process, which follows TZ; format it in UTC like Orderly (Lecture 38.6)
- Insist that the wrong order total is an app bug to report with the trace, not a test to change or skip (Lecture 38.8)
- Propose a flaky-test policy: one retry, failOnFlakyTests on CI, a @quarantine tag with an issue annotation, kept out of the gate with grepInvert (Lecture 38.4)

## What a strong answer contains

- Names a bucket for each failure with a reason taken from its output, not a guess (Lecture 38.1)
- Mentions reading the trace from the CI report (trace on first retry) to find the cause (Lecture 38.2)
- Gives the right fixes: button role for Export CSV, a fresh workspace per test, UTC date formatting (Lecture 38.8, Lecture 38.6)
- Explains that a test that passes only on retry is marked flaky, and that --fail-on-flaky-tests makes it visible (Lecture 38.4)
- Uses --last-failed to prove the fixes quickly (Lecture 38.3)

## Objections the character raises, one at a time

1. Three retries will make it green. Why waste time?
2. It passes on my laptop, so it's the CI machine's problem.
3. The order total test is obviously wrong; just change the expected number.
4. Quarantine sounds like bureaucracy. Can't we just delete the flaky test?

## Udemy Practice Role Play fields

**Skills** (452 characters)

Triage a red Playwright build instead of hiding it with retries. Sort each failure into app bug, test bug, flaky or environment, using its output and its trace. Explain that a retry gets the same 409 for shared data, that a date formatted in the test process follows TZ (format it in UTC), and that a wrong order total is an app bug to report. Propose a policy: one retry, failOnFlakyTests on CI, a @quarantine tag with an issue link, run nightly only.

**Scenario** (410 characters)

You are the test engineer on call. The nightly Playwright run has been red for two days with four failures: an Export CSV test that times out, two tests that create the same customer (one gets 409), a due-date test that fails in one time zone, and an order total that is half what it should be. Tom, the tech lead, wants retries set to 3 and the rest skipped. You walk him through the triage and a better plan.

**Additional context** (340 characters)

Tom Reyes, tech lead. Impatient, wants the release unblocked. Raise one at a time: 1) Three retries will make it green. 2) It passes on my laptop, so CI is broken. 3) The order total test is wrong; change the number. 4) Quarantine is bureaucracy; delete the flaky test. Accept answers that name a bucket and a concrete fix for each failure.
