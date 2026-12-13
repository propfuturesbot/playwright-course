# 36.1 What CI is and what a runner is

- **Type:** demo
- **Code:** `ci-workflow.spec.ts`, `.github/workflows/ci.yml`
- **Playwright:** 1.66.0

## What it demonstrates

The course repository's real workflow, `.github/workflows/ci.yml`, read as data with the `yaml` package: the job
asks for `runs-on: ubuntu-latest`, and because that machine starts empty, its steps bring everything themselves:
checkout, setup-node, `npm ci`, Orderly's install and build, `npx playwright install --with-deps chromium`, the
checks, `npx playwright test`, and the report upload. The second test (tagged `@external`, it needs the internet)
asks the public GitHub REST API for the two latest completed runs of `ci.yml` and their jobs: each ran on
`ubuntu-latest`, on a runner with a different name, and each job's first step is "Set up job". The repository's
owner and name come from `git remote get-url origin` at run time, so no account name is in the code.

## Commands on camera

```sh
npx playwright test course/lessons/36-01-what-ci-is-and-what-a-runner-is
gh run list --workflow ci.yml
```

Real result on 2026-12-13 (macOS), the worker-style config (lesson folder, chromium, one worker, no grep):

```text
Running 2 tests using 1 worker
- actions/checkout@v6
- actions/setup-node@v6
- Install dependencies
- Install and build Orderly
- Test Orderly's API
- Install Chromium
- Type-check, lint and check the lesson format
- Run Playwright tests
- actions/upload-artifact@v5
  ✓  1 [chromium] › …/ci-workflow.spec.ts:13:1 › the job asks for a fresh ubuntu-latest runner (3ms)
run 49130209075: ubuntu-latest, GitHub Actions 1000000820, first step "Set up job"
run 49129667134: ubuntu-latest, GitHub Actions 1000000819, first step "Set up job"
  ✓  2 [chromium] › …/ci-workflow.spec.ts:30:1 › each real run got its own runner @external (1.1s)
  2 passed (1.3s)
```

With the repo config, the `@external` test runs only with `--project=external`.

## Deliberate failure

None.

## VERIFY

- Resolved: real runs of `ci.yml` exist (`gh run list --workflow ci.yml`, for example 49129667134); the jobs API
  returns `labels: ["ubuntu-latest"]`, `runner_name` and the step names without a token for a public repository
  (60 requests an hour per address).
- Open: on 2026-12-13 the latest `ci.yml` runs ended in failure at "Type-check, lint and check the lesson format"
  (other lessons' work in progress); the spec does not print or check the conclusion. Show a green run on the
  Actions page when recording the screen part.
