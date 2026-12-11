# Verified runs

Every real run that a lecture or a claim in this repository relies on. Add a row when you run something for real;
never add a row for something you did not run. "Machine" is macOS (Apple silicon), Node.js 22, unless a row says
otherwise.

| Date | What was run | Command | Result |
|---|---|---|---|
| 2026-12-10 | Playwright version | `npx playwright --version` | `Version 1.66.0` |
| 2026-12-10 | Which browser 1.66.0 needs | `npx playwright install --dry-run chromium` | Chromium build 1259 (Chrome for Testing 160.0.8195.19); not in the cache, so it was downloaded |
| 2026-12-10 | Browser install, Chromium only | `npx playwright install --no-remove chromium` | exit 0 |
| 2026-12-10 | Official scaffold, to see the generated test and config | `npm init -y playwright@latest -- --quiet --no-browsers --lang=TypeScript` (in a scratch folder) | `tests/example.spec.ts` and a config with `chromium`, `firefox`, `webkit`, none with `default: false`; `package.json` has no `type` |
| 2026-12-10 | Project option `default: false` in 1.66.0 | `npx playwright test --list` | 14 tests, all `[chromium]`; `firefox`, `webkit` and `external` are left out |
| 2026-12-10 | All projects on request | `npx playwright test sign-in-page --project="*" --list` | 9 tests: `[chromium]`, `[firefox]`, `[webkit]` |
| 2026-12-10 | Top-level `grepInvert` keeps `@external` out | `npx playwright test todo.spec.ts` | `Error: No tests found.` |
| 2026-12-10 | A project can undo the top-level `grepInvert` (`grepInvert: []` plus `grep`) | `npx playwright test --project=external` | 5 passed, all tagged `@external` |
| 2026-12-10 | `webServer` starts Orderly from `app/` with `env` merged into the shell's environment | `npx playwright test` with nothing on port 4100 | 14 passed; port 4100 free again afterwards |
| 2026-12-10 | Type-check, lint, lesson format | `npm run check` | no errors; checker: 7 lectures follow the format |
| 2026-12-10 | Lint rules are live (throwaway spec with `test.only`, a missing `await`, `waitForTimeout`; deleted afterwards) | `npx eslint tests` | `playwright/no-focused-test`, `@typescript-eslint/no-floating-promises`, `playwright/missing-playwright-await`, `playwright/no-wait-for-timeout` reported |
| 2026-12-10 | Default run, twice in a row | `npx playwright test` | 14 passed, then 14 passed |
| 2026-12-10 | Default run in CI mode (`retries`, `workers: 1`, no server reuse) | `CI=1 npx playwright test` | 14 passed |
| 2026-12-10 | Tests that need the internet (playwright.dev, demo.playwright.dev/todomvc) | `npx playwright test --project=external` | 5 passed |
| 2026-12-10 | npm scripts | `npm run test:lessons`, `npm run test:external`, `npm run app` (then `GET /api/health`) | 14 passed; 5 passed; `{"status":"ok","version":"0.1.0"}` |
| 2026-12-10 | Helpers in `course/lessons/_shared/` (`page.request` sign-in puts the session cookie in the browser) | `npx playwright test helpers` (part of the default run) | 3 passed: admin, manager and viewer each open `/dashboard` of a fresh workspace |
| 2026-12-10 | 6.1 scaffold example | `npx playwright test example.spec.ts --project=external` | 2 passed |
| 2026-12-10 | 6.2 TodoMVC, headed | `npx playwright test todo.spec.ts --project=external --headed` | 1 passed |
| 2026-12-10 | 6.3 Orderly test | `npx playwright test course/lessons/06-03-the-same-test-idea-on-orderly` | 1 passed |
| 2026-12-10 | 6.3 with the app stopped | `npx playwright test -c course/lessons/06-03-the-same-test-idea-on-orderly/no-web-server.config.ts` | 1 failed: `page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:4100/login` |
| 2026-12-10 | 6.4 command-line variants | see the table in that lecture's `notes.md` | all as listed there |
| 2026-12-10 | 6.5 deliberate failure (edit `60` to `61`, on a temporary copy) | `npx playwright test <copy>` | 1 failed after 5.3 s: `expect(locator).toHaveText(expected) failed`, `Timeout: 5000ms` |
| 2026-12-10 | 6.6 spec, headless | `npx playwright test todo-list --project=external` | 2 passed |
| 2026-12-10 | 6.7 `beforeAll` per worker | `npx playwright test before-all.spec.ts`, then with `--workers=1` | 2 workers: hook line twice; 1 worker: once |
| 2026-12-10 | 6.7 deliberate failure (edit the title, on a temporary copy) | `npx playwright test <copy> --workers=1` | 1 failed, 1 passed; the `beforeAll` line twice (new worker after the failure) |
| 2026-12-11 | GitHub Actions workflow, first runs (ubuntu-latest) | push to `main` (commits `9cf9f43`, `9239e53`) | runs 48677968899 and 48677978803: success; Orderly API tests pass, `npm run check` passes, 14 passed (8.0s). Annotation: `actions/upload-artifact@v5` targets Node.js 20, forced onto Node.js 24 |

## Not run yet

| What | Why |
|---|---|
| Firefox and WebKit projects | browsers not installed on the verifying machine; only listed with `--list` |
| UI mode, codegen, Pick Locator, `npx playwright show-report` | interactive; they need a person at the screen |
| Any command on Windows | no Windows machine was used |
