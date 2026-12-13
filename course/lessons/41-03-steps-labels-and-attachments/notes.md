# 41.3 Steps, labels and attachments

- **Type:** demo
- **Code:** `research/04-integrations.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `research/04-integrations.md` is named only because it holds the
verified path this lecture will follow; it is not code for this lecture.

Blocked: Allure needs three npm packages the repository does not have: `allure-playwright` (the reporter), `allure-js-commons` (the runtime API) and `allure` (the Allure 3 command-line tool, which needs Node 22.18 or newer). Lessons may not change `package.json` or `package-lock.json`, so adding them is an owner decision (the same blocker as 20.7).

## What it demonstrates

Planned: The Orderly "create order" test with business steps, an owner label, tags and the downloaded invoice attached through `allure-js-commons`, and the label-in-title form.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: the plan above follows the outline entry and `research/04-integrations.md`; nothing in it was run.
- Open (blocking): the packages above.
- Open: run and check whether Playwright's own `test.step` and attachments appear in Allure without the Allure API (outline VERIFY).
