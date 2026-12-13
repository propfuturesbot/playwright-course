# 25.5 Library mode: Playwright without the test runner

- **Type:** demo
- **Code:** `dashboard-picture.mjs`, `dashboard-picture.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A plain Node script with the `playwright` package: `chromium.launch({ slowMo })`, `browser.newContext()`,
`context.newPage()`, a sign-in through `context.request`, a wait for the sales report, `page.screenshot`, and
explicit `context.close()` and `browser.close()`. Next to it, the same steps as a test, with fixtures, a web-first
assertion and automatic cleanup.

## Commands on camera

Orderly running on port 4100 (`npm run app`):

```sh
cd course/lessons/25-05-library-mode-playwright-without-the-test-runner
node dashboard-picture.mjs
HEADED=1 node dashboard-picture.mjs
npx playwright test dashboard-picture.spec.ts
```

Real results on 2026-12-12: `node dashboard-picture.mjs` printed `Saved dashboard.png` (3.86 s real) and the
picture shows the loaded sales report (total $13,234.19); the file was deleted afterwards. The spec (verify-lesson):
`1 passed (4.2s)`, VERIFY PASS. The headed run needs a person: TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: `playwright` vs `@playwright/test`; no web-first assertions in Library; Library timeouts default to 30 s
  for most operations vs a 30 s per-test timeout in Test; explicit cleanup; `slowMo` launch option; run with `node`
  (research, Library).
- Resolved: `playwright` is installed as a dependency of `@playwright/test` (version 1.66.0 in `node_modules`), so
  the import works without changing `package.json`.
- Open: the repo does not list `playwright` as its own dependency; a learner copying the script into a new project
  needs `npm install playwright`.
