# 6.4 Running tests from the command line

- **Type:** demo
- **Code:** `sign-in-page.spec.ts`, `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Five ways to choose what runs: everything, one file, one test by line, one test by title, and one project; plus
`--headed` to watch. `sign-in-page.spec.ts` has three short tests of Orderly's sign-in page, so there is something
to choose between. The IDE shows the `projects` list in the root `playwright.config.ts`, which is what `--project`
picks from.

## Commands on camera

Each command was run on 2026-12-10 on macOS; the result is next to it.

| Command | Real result |
|---|---|
| `npx playwright test` | `14 passed`, all on `[chromium]` |
| `npx playwright test sign-in-page.spec.ts` | `3 passed` |
| `npx playwright test course/lessons/06-04-running-tests-from-the-command-line/sign-in-page.spec.ts:11` | `1 passed`: "the button waits for both fields" |
| `npx playwright test -g "wrong password"` | `1 passed`: "a wrong password shows an error" |
| `npx playwright test sign-in-page --headed` | `3 passed`, with browser windows |
| `npx playwright test sign-in-page --project=chromium` | `3 passed` |
| `npx playwright test sign-in-page --project="*" --list` | lists 9 tests: `[chromium]`, `[firefox]`, `[webkit]` |

The line number in the third command is the line of the `test(` call. If the file changes, the number changes.

## Deliberate failure

None.

## VERIFY

- Resolved ("do all projects run by default?"): it depends on the config. The config that create-playwright
  generated on 2026-12-10 lists `chromium`, `firefox` and `webkit` with no `default` option, so in a fresh scaffold
  a plain run uses all three. In this repository `firefox`, `webkit` and `external` have `default: false`: a plain
  `npx playwright test --list` shows only `[chromium]`, and `--project="*"` adds the others. Both were confirmed by
  running 1.66.0.
- Resolved: tests run headless and in parallel by default: the real run printed `Running 14 tests using 9 workers`
  and opened no window. The worker count depends on the machine.
- Open: Firefox and WebKit are not installed on the machine that verified this, so `--project=firefox` was listed
  but not run. Install them (`npx playwright install firefox webkit`) before filming a run on them.
- Open: the commands were run on macOS only. Run them once in Windows PowerShell before filming the Windows part;
  quoting of `"*"` and of the `-g` text may differ.
