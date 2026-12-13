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
| 2026-12-10 | Sections 7 to 9 lesson specs, each file on its own (Orderly already running on port 4100, reused) | `npx playwright test <file>` for each of the 27 spec files in `course/lessons/07-*`, `08-*`, `09-*` | all passed; per-file counts in each lecture's `notes.md` |
| 2026-12-10 | Sections 7 to 9 lesson specs, twice in a row | `npx playwright test course/lessons/07- course/lessons/08- course/lessons/09-` | 68 passed (9.0s), then 68 passed (9.0s) |
| 2026-12-10 | Sections 7 to 9 deliberate failures (edits on temporary copies, deleted afterwards) | `npx playwright test <copies>` | 7.5, 7.7 (two edits), 8.2, 8.3, 8.4, 8.9 (`force`), 9.2 (two edits), 9.3, 9.5 failed as pasted in their `notes.md`; 8.9 `dispatchEvent` edit passed (false green); 8.6 `dragTo` on the Priorities list passed |
| 2026-12-10 | 9.4 wrong-order `waitForResponse` (click, then wait), on a temporary copy | `npx playwright test <copy> -g "start, act"`, 1 run, then `--repeat-each=2`, then `--repeat-each=10` | 13 runs: 3 hung until the 30 s test timeout, 10 passed (a race) |
| 2026-12-10 | 7.11 picked locators | `page.pickLocator()` in a scratch script, pointer clicked on each element of `/customers` | `getByRole('button', { name: 'Export CSV' })`, `getByRole('cell', { name: 'Copperline Works' }).first()` |
| 2026-12-10 | 7.9 `locateOnlyVisible` (1.66) with `test.use` | `npx playwright test locate-only-visible.spec.ts` | 1 passed: the text locator found 1 of 2 "Apply coupon" buttons |
| 2026-12-10 | Sections 10 to 12 lesson specs, twice in a row (Orderly already running on port 4100, reused) | `npx playwright test course/lessons/10- course/lessons/11- course/lessons/12-` | 51 passed (8.4s), then 51 passed (8.8s) |
| 2026-12-10 | Type-check, lint, lesson format with sections 7 to 12 present | `npm run check` | exit 0, no lint warnings; checker: 51 lectures follow the format |
| 2026-12-10 | 10.7 the whole-run expect timeout | `npx playwright test -c course/lessons/10-07-expect-configure-and-assertion-timeouts/ten-second-expect.config.ts` | 2 passed |
| 2026-12-10 | 10.7 report badge with the plain 5 s expect, on a temporary copy | `npx playwright test <copy> -g slowExpect --repeat-each=6` | 6 passed, about 4.5 s each |
| 2026-12-10 | 10.4 committed spec repeated | `npx playwright test disappearing.spec.ts --repeat-each=5` | 10 passed (6.3s) |
| 2026-12-10 | Sections 10 to 12 deliberate failures (edits on temporary copies outside the repository, deleted afterwards) | `npx playwright test -c <scratch config> <copy>` | 10.2, 10.3 (5 of 5), 10.4 (toast 5 of 5, spinner 10 of 10), 10.5, 10.6, 10.7, 10.8, 10.9 (two edits), 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7 (two edits), 11.8 (video kept), 12.4 failed as pasted in their `notes.md` |
| 2026-12-10 | Things that did not fail (temporary copies) | same | 11.1 click first, then `context.waitForEvent('page')`: 10 of 10 passed; 11.7 `page.$('h1')` without a reload: 10 of 10 passed; 12.3 `page.pause()` in a headless run without `--debug`: 1 passed, the pause did nothing |
| 2026-12-10 | 12.3 lint on an added `page.pause()` (file not changed, text piped in) | `npx eslint --stdin --stdin-filename <spec>` | `playwright/no-page-pause` warning |
| 2026-12-10 | 12.5 verbose API log | `DEBUG=pw:api npx playwright test course/lessons/12-05-pwdebug-console-and-debug-pw-api` | 1 passed; `pw:api` lines for every call, including request and response headers with the session cookie |
| 2026-12-10 | 12.1 codegen flags on 1.66.0 | `npx playwright codegen --help` | flag list pasted in 12.1 `notes.md`; the viewport flag is `--viewport-size` |
| 2026-12-11 | 7.2 pilot film run: both tests, Chromium, video on, slowMo 500 (terminal text and browser video from this one run) | `npx playwright test -c course/video/pilots/07-02/run/record.config.ts` with Orderly started by hand on port 4100 | 2 passed (4.0s); video 1280x720, 4.4 s; saved as course/video/pilots/07-02/run/run.mp4 and run-terminal.txt |

## Not run yet

| What | Why |
|---|---|
| Firefox and WebKit projects | browsers not installed on the verifying machine; only listed with `--list` |
| UI mode, codegen, Pick Locator, `npx playwright show-report` | interactive; they need a person at the screen |
| Any command on Windows | no Windows machine was used |
| 2026-12-13 | Orderly buggy build (`x-orderly-build: buggy` / `?build=buggy`), off by default | `npm test` in `app/` | 86 pass, 0 fail (4 new in `server/test/build.test.ts`) |
| 2026-12-13 | 53.2 capstone suite, both builds | `npx playwright test -c course/lessons/53-02-build-your-suite-against-the-buggy-build/capstone.config.ts` | 1 failed (`[buggy]` order total: expected "$13.50", received "$4.50"), 3 passed |
| 2026-12-13 | 51.5 night run on the buggy build in GitHub Actions | `gh workflow run lesson-51-5-night-run.yml` | run 49136080991: 3 failed, 1 passed (by design); artifact `night-run` (report and traces). Earlier run 49135887661 uploaded nothing (fixed `outputDir`) |
| 2026-12-13 | 53.3 capstone on both builds in GitHub Actions | `gh workflow run lesson-53-3-capstone.yml` | run 49136083947: success; normal job 2 passed, buggy job 1 failed (continue-on-error); artifacts `report-normal`, `report-buggy`. Earlier run 49135890260 had empty artifacts |
| 2026-12-13 | Agent sessions for 51.5 and 51.7 (Claude Code 2.1.332, `claude -p --output-format json`, model claude-sonnet-5-5, scratch clone) | see `course/lessons/51-07-cost-and-speed-measured-on-real-sessions/sessions/` | s1-triage 009b89e2 (22 turns, 47.6 s, 0.199 USD); s2-mcp 4ffd6c6d (7, 12.9 s, 0.089); s3-cli fa0ae455 (Orderly was down; 6, 11.2 s, 0.081); s4-cli c4460372 (7, 19.4 s, 0.091) |
| 2026-12-13 | 45.4 trcli upload to TestRail (after the outage) | run 49158745088 (dispatched by the coordinator) | success: 2 passed; trcli created cases C48, C49 and run R13, submitted 2 results |
| 2026-12-13 | 45.5 case IDs in titles, mode right and mode wrong | `gh workflow run lesson-45-5-testrail-case-ids.yml -f mode=right`, then `-f mode=wrong` | run 49159029288 success: run R14, 4 results on 2 tests, no case created; run 49159169865 failure: `Error: Section duplicates detected`, nothing uploaded |
