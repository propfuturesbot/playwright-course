# 3.2 `npm init playwright@latest` and every file it creates

- **Type:** demo
- **Code:** `scaffold/playwright.config.ts.txt`, `scaffold/package.json.txt`, `scaffold/package-lock.json.txt`, `scaffold/example.spec.ts.txt`, `scaffold/playwright.yml.txt`, `scaffold/gitignore.txt`, `scaffold.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Scaffolding a new, empty folder with `npm init playwright@latest`, answering each prompt on purpose, and reading
every generated file once: `playwright.config.ts` (tests folder, parallel, retries on CI, HTML reporter, trace on
first retry, three browser projects, headless by default because no `headless` line is set), `package.json` and
its lock file, `tests/example.spec.ts`, `.github/workflows/playwright.yml` and `.gitignore`. Then the example test
runs with `npx playwright test`.

The generated files are saved byte for byte in `scaffold/` with a `.txt` ending. They are not course code: the
config has lines longer than 68 characters, and the example test visits playwright.dev, so as `.ts` files they
would break the lesson rules and run in the course suite. On camera the IDE shows the freshly scaffolded folder
itself. `scaffold.spec.ts` checks the claims the narration makes about these files.

## Commands on camera

Real run on 2026-12-12 in a new empty folder (`--quiet` takes the defaults without prompts; on camera, run it
without `--quiet` and answer the four prompts):

```sh
npm init playwright@latest -- --quiet --gha
npx playwright --version
npx playwright test
npx playwright show-report
```

- `npm init playwright@latest -- --quiet --gha`: downloaded the browsers, then printed `✔ Success! Created a
  Playwright Test project at …`, the list of suggested commands (`npx playwright test`, `--ui`,
  `--project=chromium`, `example`, `--debug`, `codegen`) and "Visit https://playwright.dev/docs/intro for more
  information."
- `npx playwright --version`: `Version 1.66.0`
- `npx playwright test` on this machine: `4 passed` (chromium, webkit), `2 failed` (firefox). Both firefox
  failures are `browserType.launch: Failed to launch the browser process.` with `Could not find profile folder.`
  in the browser log: Firefox does not start on the machine these notes were made on (a local problem, not the
  scaffold). See Open below.
- `npx playwright test course/lessons/03-02-npm-init-playwright-latest-and-every-file-it-creates`, real result on
  2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`): `3 passed (661ms)`, `VERIFY PASS`.

Options printed by `npm init playwright@latest -- --help` on 2026-12-12:
`--browser <browser...>`, `--no-browsers`, `--no-examples`, `--install-deps`, `--next`, `--beta`, `--ct`,
`--quiet`, `--gha`, `--lang <language>`.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY, re-read for 1.66): https://playwright.dev/docs/intro on 2026-12-12 lists the prompts
  "TypeScript or JavaScript (default: TypeScript)", "Tests folder name (default: `tests`, or `e2e` if `tests`
  already exists)", "Add a GitHub Actions workflow (recommended for CI)", "Install Playwright browsers (default:
  yes)", and the files `playwright.config.ts`, `package.json`, `package-lock.json`, `tests/example.spec.ts`. No
  `tests-examples` folder, and the real 1.66 scaffold created none.
- Resolved: the real scaffold also wrote `.gitignore` and (with the workflow answer) `.github/workflows/playwright.yml`.
- Resolved: re-running the init command: research/01 quotes the docs, it "can be re-run later" and "does not
  overwrite existing tests". Not tried on camera.
- Note for the narration: the scaffold's workflow uses `actions/checkout@v4`, `actions/setup-node@v4`,
  `actions/upload-artifact@v4` and `timeout-minutes: 60`; the docs' CI page (research/01) shows `@v6` / `@v5`.
  The course repo's own workflow follows the docs. Say so if the workflow is shown.
- Open: Firefox does not launch on this machine ("Could not find profile folder."). Re-run `npx playwright test`
  on the recording machine and show its real result; if Firefox fails there too, fix the machine first.
- TODO(recording): the interactive prompts, the generated files in the VS Code explorer, the HTML report.
