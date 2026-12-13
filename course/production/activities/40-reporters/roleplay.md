# Role play, section 40: Agree on test reports with a QA manager who wants everything

**Meeting:** Reports and notifications for the nightly run (10 minutes)

**You play:** Test engineer who owns the Playwright configuration

**You talk to:** Grace Mwangi, QA manager

## Scenario

The nightly Playwright run currently prints the dot reporter on CI and nothing else. Grace, the QA manager, wants an HTML report, a JUnit file for her test management tool, a Slack message, and a summary her team can read in the log. The learner explains how several reporters run together, what each built-in reporter gives, how the JUnit file shows retries, and how a custom reporter sends Slack safely.

## The character

Organised and demanding. She wants the HTML report for her testers, a JUnit file for the test management tool, a Slack message every night, and a short summary in the CI log. She once saw a nightly run go red because a notification service was down and never wants that again. She also wonders whether flaky tests are counted as failures.

First line: "I need four things from every nightly run: the HTML report, a JUnit file, a Slack message and a summary in the log. Can Playwright do all of that at once?"

## Your goals

- Explain that reporters can run together in a reporter array, and that --reporter replaces the list while --add-reporter adds to it (Lecture 40.2)
- Explain the JUnit output: one testcase per test even when retried, with the project in the name when includeProjectInTestName is set (Lecture 40.3)
- Explain how a custom reporter counts outcomes: keep the latest result per test and use test.outcome(), so a flaky test is counted once, as flaky (Lecture 40.4)
- Explain how the Slack reporter stays safe: it sends only when the webhook secret is set and on main, and logs a Slack error instead of throwing (Lecture 40.5)
- Mention onlyFailures to keep the HTML report small on big runs (Lecture 40.2)

## What a strong answer contains

- Proposes a concrete reporter list, for example dot or failures for the log, html, junit and the custom reporter (Lecture 40.1, Lecture 40.2)
- Warns that a --reporter flag on the command line would drop the configured reporters (Lecture 40.2)
- Explains that a Slack problem must never change the test result, and how the reporter ensures it (Lecture 40.5)
- Keeps the webhook URL in a repository secret, never in the code (Lecture 40.5)
- Says where to send from when the suite is sharded: the merge job (Lecture 40.5, Lecture 37.4)

## Objections the character raises, one at a time

1. Doesn't running four reporters slow the tests down or fight over the output?
2. My test management tool will show a retried test twice, won't it?
3. Last time Slack was down and the whole nightly went red. How do I know that won't happen?
4. Why not just put the webhook URL in the config file? It's only Slack.

## Udemy Practice Role Play fields

**Skills** (443 characters)

Agree on a reporter setup for a nightly Playwright run. Points: several reporters run together in a reporter array; --reporter replaces the list, --add-reporter adds; JUnit has one testcase per test even when retried, with the project in the name via includeProjectInTestName; a custom reporter keeps the latest result per test and uses test.outcome(); the Slack reporter sends only with the secret on main and logs errors instead of throwing.

**Scenario** (373 characters)

You are the test engineer who owns the team's Playwright configuration. The nightly run prints only dots on CI. Grace, the QA manager, wants an HTML report for testers, a JUnit file for her test management tool, a Slack message every night and a short summary in the log. She once saw a nightly go red because a notification service was down. You agree on a setup with her.

**Additional context** (363 characters)

Grace Mwangi, QA manager. Organised, wants everything. Raise one at a time: 1) Do four reporters slow tests or clash? 2) Will my tool show a retried test twice? 3) Last time Slack was down the nightly went red; how do I know it won't again? 4) Why not put the webhook URL in the config? Accept answers that name the reporter list and how Slack errors are handled.
