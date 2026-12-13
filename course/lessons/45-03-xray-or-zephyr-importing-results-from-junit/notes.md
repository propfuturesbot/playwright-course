# 45.3 Xray or Zephyr: importing results from JUnit

- **Type:** demo
- **Code:** `research/04-integrations.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `research/04-integrations.md` is named only because it holds the
verified path this lecture will follow; it is not code for this lecture.

Blocked: Xray and Zephyr are paid Jira apps (trial needed). It needs a Jira site with the Xray app, an Xray API key (client id and secret, not the Jira token), and the `@xray-app/playwright-junit-reporter` package, which is not in `package.json` (owner decision).

## What it demonstrates

Planned: A `test_key` annotation, the Xray JUnit reporter writing XML, and a CI step posting it to the Xray Cloud JUnit import endpoint with `projectKey`.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: the plan above follows the outline entry and `research/04-integrations.md`; nothing in it was run.
- Open (blocking): a Jira site with an Xray trial, Xray API keys, the reporter package.
- Open: the Zephyr upload hostname and `autoCreateTestCases` after the product rename.
