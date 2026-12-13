# 41.2 Setting up `allure-playwright`

- **Type:** demo
- **Code:** `research/04-integrations.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `research/04-integrations.md` is named only because it holds the
verified path this lecture will follow; it is not code for this lecture.

Blocked: Allure needs three npm packages the repository does not have: `allure-playwright` (the reporter), `allure-js-commons` (the runtime API) and `allure` (the Allure 3 command-line tool, which needs Node 22.18 or newer). Lessons may not change `package.json` or `package-lock.json`, so adding them is an owner decision (the same blocker as 20.7).

## What it demonstrates

Planned: Orderly config gains `allure-playwright` next to `line` with `resultsDir`, then the Allure 3 tool runs `generate` and `open` with the `awesome` plugin.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: the plan above follows the outline entry and `research/04-integrations.md`; nothing in it was run.
- Open (blocking): add `allure-playwright`, `allure-js-commons` and `allure` as devDependencies (owner), pinned to the versions confirmed on recording day (research: 3.16.0, 3.16.0 and 3.34.1).
- Open: confirm `allure-playwright` runs on Playwright 1.66.0 (it declares `>=1.62.0`) and the config file name the installed `allure` accepts (research lists `allurerc.*`).
