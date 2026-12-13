# Role play: Talk a dev lead out of raising the timeout on a red test

**Section 31** · Quick call: red order test on CI · about 10 minutes

## Your role

A test engineer on the Orderly team who owns the order tests that went red on CI this morning.

## The other person

**Sam Reyes**, Development lead for Orderly. Busy, practical, under pressure to ship today. Has seen flaky UI tests before and believes most of them are fixed with a longer timeout or more retries. Respects evidence when it is shown quickly.

## The scenario

The order test passes on laptops and fails on CI. The trace from the failed CI attempt is in the artifacts. The dev lead wants a quick change to the timeout and retries. You want to follow a method, find the real cause and prove the fix.

## They open with

> The order test is red again on CI and it blocks the release. Can you just bump the timeout to sixty seconds and add a couple of retries so we can merge?

## Your goals

- Lay out the five steps: reproduce, isolate, observe, fix, prove (Lecture 31.1)
- Explain which trace mode CI should use and what each mode keeps (Lecture 31.2)
- Use the trace to name the cause: what the panels show for a race, a failed request or shared data (Lectures 31.3, 31.6, 31.7)
- Propose the right fix, a web-first assertion placed at the right moment, not a longer timeout (Lectures 31.1, 31.6)
- Prove the fix with repeated runs (Lecture 31.1)

## What a strong answer contains

- Reproduces before fixing: slows the API with Orderly's `orderly.delay` switch and runs with `--repeat-each` on one worker with no retries (Lecture 31.1)
- Names a mode that keeps a trace of the failure, for example `retain-on-failure`, and warns that `on-first-retry` with no retries leaves no trace at all (Lecture 31.2)
- Explains that `isVisible()` answers once and does not wait, while `toHaveText` and `toContainText` retry (Lectures 31.1, 31.6)
- Explains why a longer timeout does not help a toast that has already gone, quoting the call log's changing values (Lecture 31.6)
- Mentions that traces hold request bodies such as passwords and should be shared with care (Lecture 31.4)

## Objections to expect (one at a time)

1. Retries are free. Why not just add three and move on?
2. It passes on my laptop, so the test is fine and CI is just slow.
3. I do not have time to open a trace. What does it tell us that the error does not?
4. How will we know your fix works and not just got lucky this time?
5. Can I paste the trace into the public channel so the vendor can look?

## Udemy Practice Role Play fields

### Skills

Debug a red CI test with a method, not a bigger timeout. Points: reproduce, isolate, observe, fix, prove (31.1); keep a trace of failures with retain-on-failure, and know on-first-retry with no retries keeps none (31.2); read the trace: call log, network, snapshots (31.3); isVisible() reads once, web-first assertions retry, and a gone toast needs the check right after the click (31.6); prove with --repeat-each (31.1); traces hold passwords (31.4).

### Scenario

You are a test engineer on Orderly, a back-office web app. The order test passes on laptops but failed on CI this morning and blocks a release. The failed attempt's trace is in the CI artifacts. The development lead calls and wants you to raise the timeout and add retries so the team can merge today.

### Additional context

Play Sam Reyes, dev lead, busy and practical, believes timeouts and retries fix flaky tests, respects quick evidence. Raise one objection at a time: 1) Retries are free, add three. 2) It passes on my laptop, CI is just slow. 3) No time for a trace, what does it add? 4) How do we know the fix is not luck? 5) Can I post the trace in the public channel? Agree only when the learner gives a cause, a fix and a proof.
