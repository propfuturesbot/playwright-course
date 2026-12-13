# 1.3 Preview: the CI run and the trace

- **Type:** demo
- **Code:** `.github/workflows/ci.yml`, `playwright.config.ts`
- **Playwright:** 1.66.0

**Status: NOT READY TO FILM.** This lecture is real footage of a real failing CI run. That run does not exist
yet, so there is nothing to record and no lesson code was written. Nothing here is staged.

## What it demonstrates

Planned (outline): a push to the course repo starts a GitHub Actions run, `webServer` starts Orderly, one test
fails on its first try, and the trace recorded by `trace: 'on-first-retry'` shows why. The learner sees the
workflow file, the `webServer` and `trace` lines of `playwright.config.ts`, the run page with the failed job and
its `playwright-report` artifact, and `npx playwright show-report` on the downloaded report with the trace open.

What exists today: the workflow (`.github/workflows/ci.yml`: `npm ci`, Orderly built, `npx playwright
install --with-deps chromium`, `npm run check`, `npx playwright test`, `actions/upload-artifact@v5` with `name:
playwright-report`, `if: ${{ !cancelled() }}`, `retention-days: 30`) and the config (`retries: process.env.CI ?
2 : 0`, `trace: 'on-first-retry'`, `webServer` running `npm start` in `app` with `ORDERLY_DB: ':memory:'` and
`ORDERLY_SEED_DATE: '2026-01-15'`).

## Commands on camera

None recorded yet. Planned, after the artifact is downloaded and unzipped:

```sh
npx playwright show-report playwright-report
```

## Deliberate failure

Not written yet. It must be a real failure on CI (see VERIFY), not a staged one.

## VERIFY

- Resolved: `trace: 'on-first-retry'` records a trace on the first retry, and the CI page recommends traces over
  videos and screenshots for CI failures (research/01, best practices and CI pages). A downloaded report is viewed
  with `npx playwright show-report name-of-my-extracted-playwright-report` (research/01, CI page), and
  `show-report` also accepts a `.zip` (research/01, release notes).
- Open (blocks filming, outline VERIFY): "Needs a real red run from the course repo (run ID logged), not a staged
  one." No such run is logged. Someone with push rights must get one: a test that fails on its first attempt on CI
  (the honest way: a test that is really flaky on CI, or a real defect such as Orderly's buggy build once it
  exists), with the run ID written in `docs/VERIFIED.md`. This agent may not run git or push.
- Open: decide which test fails. A test edited only to fail would be a staged failure and breaks rule A7 of
  docs/CODE-ON-SCREEN-RULES.md.
- Open: once the run exists, write the lesson code (if any test file is shown), capture the real CI log, the
  artifact and the trace, and only then fill in "Commands on camera".
