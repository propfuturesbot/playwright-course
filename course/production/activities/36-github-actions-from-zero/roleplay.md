# Role play, section 36: Keep the admin password out of the workflow file

**Meeting:** Why the hosted-admin test skips on fork pull requests (10 minutes)

**You play:** Test engineer who owns the Playwright workflow on GitHub Actions

**You talk to:** Marco Bellini, Engineering manager

## Scenario

The repository's workflow runs the Playwright suite on every push and pull request. The hosted-admin test signs in to the hosted Orderly with credentials stored as repository secrets. On a pull request from a fork the test was skipped. Marco wants to hard-code the credentials in the workflow file and add a job time limit. The learner explains how secrets reach the test, why the skip is correct, and how to keep reports and time limits safe.

## The character

Pragmatic, busy, not a CI expert. He saw a pull request from a contributor's fork where the hosted-admin test was skipped, and he wants it fixed today. His idea is to put the admin email and password straight into the workflow file so every run has them. He also wants the job capped with timeout-minutes so runners never hang.

First line: "The admin test was skipped on that contributor's pull request. Can we just write the admin password into playwright.yml so it always runs?"

## Your goals

- Explain that the credentials live in the repository secrets and reach only one step as ORDERLY_ADMIN_EMAIL and ORDERLY_ADMIN_PASSWORD (Lecture 36.7)
- Explain that a fork's pull request gets no secrets, an unset secret reads as an empty string, and the test skips instead of failing (Lecture 36.7)
- Warn that traces, HTML reports and console logs can contain credentials, so they go only to a trusted artifact store (Lecture 36.7)
- Propose globalTimeout in the config instead of timeout-minutes, so a stuck run still writes its report (Lecture 36.8)
- Keep the report upload running after a red test step with if: ${{ !cancelled() }} (Lecture 36.4)

## What a strong answer contains

- Says the password never goes into the repository; it is a repository secret under Settings, Secrets and variables, Actions (Lecture 36.7)
- Explains the fork rule correctly: secrets are not passed to the runner for a workflow triggered from a fork, so the skip is the intended result (Lecture 36.7)
- Mentions that report artifacts can carry credentials and must be uploaded only to a trusted store (Lecture 36.7)
- Explains globalTimeout versus timeout-minutes: Playwright stops itself and still writes the report; a killed runner leaves none (Lecture 36.8)
- Stays calm, gives Marco a concrete plan, and does not agree to hard-coding the password

## Objections the character raises, one at a time

1. It is just a test account. Why can't the password sit in the YAML file?
2. A skipped test looks like a pass. Shouldn't it fail when the secret is missing?
3. Then let's at least attach the full trace to every run so I can see what happened.
4. I still want timeout-minutes: 10 on the job so runners never hang.

## Udemy Practice Role Play fields

**Skills** (487 characters)

Explain how GitHub Actions secrets reach a Playwright test and why the hosted-admin test skips on a fork's pull request. Make these points: credentials are repository secrets, passed to one step as ORDERLY_ADMIN_EMAIL and ORDERLY_ADMIN_PASSWORD; a fork's pull request gets no secrets, an unset secret is an empty string, so the test skips; traces and reports can contain credentials, so upload them only to a trusted store; use globalTimeout, not timeout-minutes, so the report survives.

**Scenario** (435 characters)

You are the test engineer who owns the team's Playwright workflow on GitHub Actions. A pull request from a contributor's fork ran the suite, and the hosted-admin test, which signs in with credentials stored as repository secrets, was skipped. Your engineering manager, Marco, calls you to fix it fast. He wants the admin password written into the workflow file and a timeout-minutes limit on the job. You talk him through a safer plan.

**Additional context** (414 characters)

Marco Bellini, engineering manager. Busy, practical, not a CI expert. Raise these one at a time and accept a clear answer: 1) It is only a test account, so put the password in the YAML. 2) A skipped test looks like a pass; shouldn't it fail? 3) Attach the full trace to every run so I can see everything. 4) I still want timeout-minutes: 10 on the job. Agree once the learner gives a concrete plan and the reasons.
