# 13.6 Environment variables, `.env` and the CLI flags that override config

- **Type:** demo
- **Code:** `env.config.ts`, `.env.example`, `sign-in.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`env.config.ts` takes `baseURL` from `process.env.ORDERLY_URL` and keeps `http://localhost:4100` only as the
default, so the same suite can point at a staging copy without anyone editing the config. Before that it loads a
`.env` file next to the config when one exists. The spec reads the account from `ORDERLY_EMAIL` and
`ORDERLY_PASSWORD`: secrets live in the environment, not in the code. `.env` itself is never committed (the repo's
`.gitignore` has `.env` and `.env.*` with `!.env.example`); `.env.example` shows what to put in it. Then the same
suite runs with different command-line flags that override the config for one run only.

## Commands on camera

```sh
npx playwright test -c course/lessons/13-06-environment-variables-env-and-the-cli-flags-that-override-config/env.config.ts
cp course/lessons/13-06-environment-variables-env-and-the-cli-flags-that-override-config/.env.example course/lessons/13-06-environment-variables-env-and-the-cli-flags-that-override-config/.env
npx playwright test -c …/env.config.ts
ORDERLY_URL=http://127.0.0.1:4100 npx playwright test -c …/env.config.ts --workers=1 --retries=1 --reporter=dot
npx playwright test -c …/env.config.ts --add-reporter=dot
npx playwright test -c …/env.config.ts --timeout=10000 --global-timeout=60000 --trace=on --output=test-results/env-run
```

(`…` stands for the lesson folder; the `.env` copy was deleted again after the second run.) Real results on
2026-12-12:

```text
### no .env
baseURL: http://localhost:4100, user: admin@orderly.test
  ✓  1 …/sign-in.spec.ts:7:1 › sign in on the configured Orderly (216ms)
  ✓  2 …/sign-in.spec.ts:25:1 › the customers page opens (105ms)
  2 passed (959ms)

### with .env
baseURL: http://127.0.0.1:4100, user: manager@orderly.test
  ✓  1 …/sign-in.spec.ts:7:1 › sign in on the configured Orderly (228ms)
  ✓  2 …/sign-in.spec.ts:25:1 › the customers page opens (102ms)
  2 passed (966ms)

### ORDERLY_URL on the command line, --workers=1 --retries=1 --reporter=dot
Running 2 tests using 1 worker
baseURL: http://127.0.0.1:4100, user: admin@orderly.test
··
  2 passed (970ms)

### --add-reporter=dot (the config's list reporter AND dot)
Running 2 tests using 1 worker

Running 2 tests using 1 worker
baseURL: http://localhost:4100, user: admin@orderly.test
baseURL: http://localhost:4100, user: admin@orderly.test
  ✓  1 …/sign-in.spec.ts:7:1 › sign in on the configured Orderly (227ms)
·  ✓  2 …/sign-in.spec.ts:25:1 › the customers page opens (105ms)
·
  2 passed (968ms)

  2 passed (968ms)

### --timeout --global-timeout --trace=on --output
  2 passed (1.0s)
  test-results/env-run/ then held: sign-in-sign-in-on-the-configured-Orderly, sign-in-the-customers-page-opens
```

`--reporter=dot` replaced the config's `list` reporter (only dots); `--add-reporter=dot` kept `list` and added
`dot`, so both printed. The variable given on the command line (run 3) changed `baseURL` without a `.env` file.

## Deliberate failure

None.

## VERIFY

- Resolved: `.env` files "via the `dotenv` package: `dotenv.config({ path: path.resolve(__dirname, '.env') })` in
  `playwright.config.ts`" (test-parameterize, research/01 line 408). The repo does not have `dotenv` installed and
  this lesson may not change package files, so the config uses Node's built-in `process.loadEnvFile(path)`
  (Node 22.23.5 here; `typeof process.loadEnvFile` is `function`). Same idea, no dependency.
- Resolved: CLI flags `--add-reporter` ("adds to configured reporters instead of replacing"), `-c, --config`,
  `--global-timeout`, `--headed`, `--output <dir>`, `--project`, `--reporter`, `--retries`, `--timeout`, `--trace`,
  `-j, --workers` (test-cli, research/01 line 326). The real runs above show `--reporter` against
  `--add-reporter`.
- Resolved: page facts from the running app: textboxes "Email" and "Password", button "Sign in", headings
  "Dashboard" and "Customers"; Orderly listens on both `localhost` and `127.0.0.1` (app/server/src/main.ts).
- Open: `--headed` and `--project` were not run (the lesson config has no projects; headed needs a person at the
  screen). TODO(recording).
- Open: an Orderly "staging copy" does not exist; `127.0.0.1` stands in for a second address of the same app.
- Open: the `dotenv` package version. If the course adds `dotenv` to `package.json` later, switch the config to
  the docs' `dotenv.config(...)` form.
