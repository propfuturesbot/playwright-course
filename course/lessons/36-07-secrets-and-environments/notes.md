# 36.7 Secrets and environments

- **Type:** demo
- **Code:** `playwright.yml`, `secrets.config.ts`, `hosted-admin.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The hosted Orderly's admin email and password are repository secrets (Settings, Secrets and variables, Actions),
never text in the repo. `playwright.yml` hands them to one step only, as environment variables
`ORDERLY_ADMIN_EMAIL` and `ORDERLY_ADMIN_PASSWORD`, plus the hosted address from a repository variable
`ORDERLY_URL`. `hosted-admin.spec.ts` reads the variables and skips itself when they are empty, which is what a
pull request from a fork gets: "secrets are not passed to the runner when a workflow is triggered from a forked
repository", and an unset secret reads as an empty string. Locally the same test runs against a fresh Orderly with
the public demo credentials typed on the command line, and is skipped without them. The docs warning is said on
camera: traces, HTML reports and console logs can contain credentials, so they go only to a trusted artifact store.

## Commands on camera

```sh
npx playwright test -c course/lessons/36-07-secrets-and-environments/secrets.config.ts
ORDERLY_ADMIN_EMAIL=admin@orderly.test ORDERLY_ADMIN_PASSWORD=orderly123 npx playwright test -c course/lessons/36-07-secrets-and-environments/secrets.config.ts
```

The demo credentials are Orderly's public test data (printed on its sign-in page), not a secret.

Real results on 2026-12-12 (fresh Orderly each run):

```text
no variables
Running 1 test using 1 worker
  -  1 [chromium] › …/hosted-admin.spec.ts:8:1 › the admin signs in on the hosted copy
  1 skipped

with ORDERLY_ADMIN_EMAIL and ORDERLY_ADMIN_PASSWORD
Running 1 test using 1 worker
  ✓  1 [chromium] › …/hosted-admin.spec.ts:8:1 › the admin signs in on the hosted copy (233ms)
  1 passed (877ms)
```

`python3 course/tools/verify-lesson.py course/lessons/36-07-secrets-and-environments` on 2026-12-12 (repository config, chromium):
`1 skipped (no secret variables in that run, which is the point)`, then `VERIFY PASS`.

## Deliberate failure

None.

## VERIFY

- Resolved: `${{ secrets.NAME }}` read into a step's `env:`, an unset secret evaluating to an empty string, and
  "With the exception of `GITHUB_TOKEN`, secrets are not passed to the runner when a workflow is triggered from a
  forked repository" are from GitHub's "Using secrets in GitHub Actions" docs source, read 2026-12-12. The "never
  print secrets" warning is on the same page.
- Resolved: "Properly handling Secrets" on https://playwright.dev/docs/ci-intro (research/01): traces, HTML reports
  and console logs can contain credentials; upload only to trusted artifact stores or encrypt.
- Resolved: `vars.ORDERLY_URL` uses the `vars` context, which GitHub's `jobs.<job_id>.environment` docs list among
  the allowed expression contexts. Parsed with Ruby's YAML loader.
- Open (outline VERIFY, environments): the workflow does not use `jobs.<job_id>.environment` yet. GitHub's docs
  (read 2026-12-12) give `environment: staging_environment` or `name` + `url`, and "All deployment protection rules
  must pass before a job referencing the environment is sent to a runner". Per-environment secrets and approval
  rules must be set up and run on the course repo before that half is scripted.
- Open: whether repository variables (`vars`) reach a fork's pull request was not checked; the workflow installs
  Orderly anyway, so with no `ORDERLY_URL` the config starts a local copy and the test skips.
- Open: the Secrets settings page (values blurred), a masked value in a real run log, and the fork pull request run
  that skips. Not run here. TODO(recording).
- Open: `eslint-plugin-playwright` warns `playwright/no-skipped-test` on the conditional `test.skip` (a warning, not
  an error); the skip is the point of the lecture.

## Real run on GitHub Actions

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126799916 (2026-12-13, `.github/workflows/lesson-36-7-secrets.yml`, started by hand): success; the repository has no `ADMIN_EMAIL` / `ADMIN_PASSWORD` secret and no `ORDERLY_URL` variable, so the step's `env:` shows all three empty, the config starts a local Orderly and the test is skipped (`1 skipped`), the same as a fork's pull request. No secret was created; the Secrets settings page and a masked value are not recorded. Output in `ci-log.txt`. Recorded by `course/video/captures/36-07`.
