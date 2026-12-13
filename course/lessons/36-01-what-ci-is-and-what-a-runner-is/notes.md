# 36.1 What CI is and what a runner is

- **Type:** demo
- **Code:** `ci-workflow.spec.ts`, `actions-runs.json`, `.github/workflows/ci.yml`
- **Playwright:** 1.66.0

## What it demonstrates

The course repository's real workflow, `.github/workflows/ci.yml`, read as data with the `yaml` package: the job
asks for `runs-on: ubuntu-latest`, and because that machine starts empty, its steps bring everything themselves:
checkout, setup-node, `npm ci`, Orderly's install and build, `npx playwright install --with-deps chromium`, the
checks, `npx playwright test`, and the report upload. The second test reads `actions-runs.json`: GitHub's real
REST API answer for the two latest completed runs of `ci.yml` and their first job, saved with `gh api` (date in the
file; only id, labels, runner name and first step are kept, no account name). Each ran on `ubuntu-latest`, on a
runner with a different name, and each job's first step is "Set up job". Saving the answer keeps the recorded run
free of the network and of GitHub's unauthenticated rate limit (the test used to call the API live, tagged
`@external`).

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

Refresh the saved answer (2026-12-13, 17:09 UTC) from the repo root:

```sh
repo=$(git remote get-url origin | sed -E 's#^.*github\.com[:/]##; s#\.git$##')
gh api "repos/$repo/actions/workflows/ci.yml/runs?status=completed&per_page=2" --jq '.workflow_runs[].id'
gh api "repos/$repo/actions/runs/<id>/jobs" --jq '.jobs[0] | {labels, runner_name, first_step: .steps[0].name}'
```

Real result of the spec on 2026-12-13 (macOS, worker-style config): `2 passed`; the second test printed
`saved from GitHub's API on 2026-12-13T17:09Z`, `run 49137427010: ubuntu-latest, GitHub Actions 1000000855, first
step "Set up job"` and `run 49137098635: ubuntu-latest, GitHub Actions 1000000854, first step "Set up job"`.

## Deliberate failure

None.

## VERIFY

- Resolved: real runs of `ci.yml` exist (`gh run list --workflow ci.yml`, for example 49129667134); the jobs API
  returns `labels: ["ubuntu-latest"]`, `runner_name` and the step names without a token for a public repository
  (60 requests an hour per address).
- Open: on 2026-12-13 the latest `ci.yml` runs ended in failure at "Type-check, lint and check the lesson format"
  (other lessons' work in progress); the spec does not print or check the conclusion. Show a green run on the
  Actions page when recording the screen part.
