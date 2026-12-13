# 41.5 Publishing Allure to GitHub Pages from Actions

- **Type:** demo
- **Code:** `research/04-integrations.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `research/04-integrations.md` is named only because it holds the
verified path this lecture will follow; it is not code for this lecture.

Blocked: Allure needs three npm packages the repository does not have: `allure-playwright` (the reporter), `allure-js-commons` (the runtime API) and `allure` (the Allure 3 command-line tool, which needs Node 22.18 or newer). Lessons may not change `package.json` or `package-lock.json`, so adding them is an owner decision (the same blocker as 20.7). It also needs a GitHub repository with Pages enabled and at least three real Actions runs.

## What it demonstrates

Planned: A workflow that restores `history.jsonl` from `gh-pages`, runs `allure generate` and publishes with `peaceiris/actions-gh-pages`.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: the plan above follows the outline entry and `research/04-integrations.md`; nothing in it was run.
- Open (blocking): the packages above, a repository with Pages and `contents: write`.
- Open: carrying `history.jsonl` between runs is a course build, not a documented recipe: run it at least three times. Check action versions on recording day.
