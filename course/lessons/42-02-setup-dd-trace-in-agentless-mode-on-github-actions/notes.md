# 42.2 Setup: `dd-trace` in agentless mode on GitHub Actions

- **Type:** demo
- **Code:** `research/04-integrations.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `research/04-integrations.md` is named only because it holds the
verified path this lecture will follow; it is not code for this lecture.

Blocked: Datadog Test Optimization is a paid product with a trial only. It needs a Datadog account (trial), an API key stored as a GitHub secret, and real GitHub Actions runs. No account exists for this course yet, and nothing here could be run or seen. `dd-trace` is also not in `package.json`.

## What it demonstrates

Planned: The test step with `NODE_OPTIONS` loading `dd-trace/ci/init`, `DD_CIVISIBILITY_AGENTLESS_ENABLED`, `DD_API_KEY`, `DD_SITE`.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: the plan above follows the outline entry and `research/04-integrations.md`; nothing in it was run.
- Open (blocking): a Datadog trial account, `DD_API_KEY` as a secret, `dd-trace` as a devDependency (owner).
- Open: confirm `dd-trace` instruments Playwright 1.66.0 in a real run.
