# Role play, section 42: Should we buy test observability? Answer the manager with evidence

**Meeting:** Test observability: buy, build or skip (10 minutes)

## Your role

Test engineer on the Orderly team who set up the Datadog Test Optimization trial on GitHub Actions.

## The other person

**Maya Okafor**, Engineering manager for the Orderly team. Practical, budget-minded, not a tester. She was asked by her director which tests got flaky this month and could not answer from the CI page. She likes short answers with one example and distrusts tools that 'fix' red builds by hiding them.

Opening line: "I need to know which of our tests got flaky this month, and whether that Datadog thing you trialled is worth paying for. Convince me, or tell me not to buy it."

## Scenario

The Orderly team ran a Datadog Test Optimization trial. The nightly runs went to Datadog from GitHub-hosted runners, and a new toast test was flaky. Maya must decide this week whether to pay for it. You explain what it adds over reports, how it is wired in, what it does and does not do for Playwright, and the cheaper alternative.

## Your goals

- Explain the difference between one report and a stored history, with the night-7 example (Lecture 42.1)
- Describe the agentless setup on a GitHub-hosted runner in two or three sentences (Lecture 42.2)
- Explain what Early Flake Detection and Auto Test Retries did on the toast test, and why the job still ended red (Lecture 42.3)
- Name what is not covered and the JUnit fallback's cost in detail (Lecture 42.4)
- Offer the do-it-yourself history from JSON reports as the alternative when the bill is not worth it (Lecture 42.1)

## What a strong answer contains

- Says a report describes one run, while questions like 'which test got flaky this month' need results stored across runs; uses the example of the order list test failing 1 of 10 nights (Lecture 42.1)
- States that `dd-trace` is loaded with `NODE_OPTIONS` on the test step only, with `DD_CIVISIBILITY_AGENTLESS_ENABLED` and an API key from a secret, and that the tests themselves know nothing about Datadog (Lecture 42.2)
- Explains one owner for retries (Playwright's own retries are 0) and that a failed first attempt still fails the job, so passing retries are not a way to a green build (Lecture 42.3)
- Mentions that Test Impact Analysis does not list Playwright and that the JUnit upload carries names, times and results but no traces or screenshots (Lecture 42.4)
- Gives a clear recommendation tied to the team's situation instead of a feature list

## Objections you will hear (one at a time)

1. Why can't I just read last night's report? It says everything passed.
2. We use GitHub's hosted runners. Don't these tools need an agent installed somewhere?
3. If Datadog retries a failing test and it passes, the build is green, right? That alone would be worth the money.
4. The JUnit upload sounds simpler. Why not only do that?
5. Could you just build this yourself instead?

## Udemy Practice Role Play fields

**Skills** (420 characters)

Explain test observability as a buy-or-build decision. Make these points: a report covers one run, while flaky-test questions need stored history (an Orderly test failed 1 night in 10); dd-trace runs agentless on GitHub-hosted runners via NODE_OPTIONS on the test step; Datadog's retries do not turn a failed first attempt green; the JUnit upload has no traces or screenshots; JSON reports give a do-it-yourself history.

**Scenario** (394 characters)

You are a test engineer on the Orderly team. You ran a Datadog Test Optimization trial: nightly Playwright runs sent from GitHub-hosted runners, and a new flaky toast test. Your engineering manager must decide this week whether to pay. In a short meeting you explain what it adds over normal reports, how it is wired in, what it does and does not do for Playwright, and the cheaper alternative.

**Additional context** (440 characters)

Play Maya, an engineering manager, not a tester. Budget-minded, wants one example per claim. Raise these one at a time: 1) Last night's report says all passed, why isn't that enough? 2) We use hosted runners; don't these tools need an agent? 3) If Datadog retries a failing test and it passes, the build is green, right? 4) Why not only the simpler JUnit upload? 5) Could you build this yourself? Accept a clear recommendation with reasons.
