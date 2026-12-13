# 27.7 A separate API project with no browser

- **Type:** demo
- **Code:** `api-project.config.ts`, `health.api.ts`, `customers.api.ts`, `dashboard.ui.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One config, two projects. The `api` project has its own `testMatch` (`*.api.ts`) and its own `use` with
`extraHTTPHeaders`; its tests ask only for the `request` fixture. Fixtures are created only when a test asks for
them, so no browser is ever launched for this project. The `chromium` project runs the browser test
(`dashboard.ui.ts`). `--project=api` runs the express lane alone; the HTML report lists both projects.

The test files are named `*.api.ts` and `*.ui.ts` because they belong to this lesson's config; the repo config
collects only `*.spec.ts`, so `verify-lesson.py` finds no tests here. The run below was made with the lesson's
config while holding the port-4100 lock.

## Commands on camera

```sh
npx playwright test -c course/lessons/27-07-a-separate-api-project-with-no-browser/api-project.config.ts --project=api
npx playwright test -c course/lessons/27-07-a-separate-api-project-with-no-browser/api-project.config.ts
npx playwright show-report
```

Real results on 2026-12-12 (the lesson config, run while holding the port-4100 lock, with `DEBUG=pw:browser` so
every browser launch is logged):

- `--project=api`: `2 passed (645ms)`, and not one `pw:browser` line: no browser was launched.
- both projects: `3 passed (831ms)`; exactly one `pw:browser <launching> ... chrome-headless-shell` line, for the
  `[chromium] the dashboard opens` test.

Typecheck and lesson checker clean. TODO(recording): the HTML report listing both projects.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/test-projects via research/01-playwright-docs.md: projects with `name`,
  `testMatch`, `use`; `npx playwright test --project=<name>` runs one project.
- Resolved (outline VERIFY): the real run with `DEBUG=pw:browser` (Playwright's browser debug log) shows no browser
  launch line for `--project=api`, and launch lines once the `chromium` project runs (see results).
- Resolved: the built-in fixtures table (research/01, Fixtures): `request` is an `APIRequestContext`, separate from
  `page`/`context`/`browser`.
- Open: a token header in the project's `extraHTTPHeaders` needs a long-lived token; Orderly's tokens are per
  session and die with the in-memory server, so the project header here is `Accept`, and the token is sent per call
  from a fresh workspace (`customers.api.ts`). Per-role contexts follow in 28.1.
