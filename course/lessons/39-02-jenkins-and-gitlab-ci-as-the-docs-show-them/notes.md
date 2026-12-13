# 39.2 Jenkins and GitLab CI, as the docs show them

- **Type:** demo
- **Code:** `Jenkinsfile`, `.gitlab-ci.yml`, `smoke.spec.ts`, `.github/workflows/ci.yml`
- **Playwright:** 1.66.0

## What it demonstrates

The Jenkins and GitLab CI setups exactly as https://playwright.dev/docs/ci shows them, mapped line by line to the
repository's GitHub workflow: the pinned Playwright image, `npm ci`, run the tests. Two lines are Orderly's own (its
`npm ci` and build, because `webServer` starts it from the `app` folder). The GitLab job shards with `parallel: 2`
and `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`; `smoke.spec.ts` has four small tests so each shard gets two.

## Commands on camera

Real Jenkins and GitLab runs need those servers; none exists for the course yet (see VERIFY). What was run on
2026-12-12 is a local rehearsal of the GitLab job's script in the same image, one container per shard, limited to
this lesson's folder (the job itself runs the whole suite) and without the build line (`app/web/dist` was already
built):

```sh
docker run --rm --init --ipc=host -v "$PWD":/work -v /work/node_modules \
  -v /work/app/node_modules -v /work/app/web/node_modules -w /work \
  -e CI_NODE_INDEX=1 -e CI_NODE_TOTAL=2 \
  mcr.microsoft.com/playwright:v1.66.0-noble /bin/bash -c \
  'npm ci && npm ci --prefix app && npx playwright test course/lessons/39-02-jenkins-and-gitlab-ci-as-the-docs-show-them --project=chromium --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL'
```

Real results (last lines):

```text
Running 2 tests using 2 workers, shard 1 of 2
  ✓  2 [chromium] › course/lessons/39-02-jenkins-and-gitlab-ci-as-the-docs-show-them/smoke.spec.ts:7:3 › smoke › sign-in page (81ms)
  ✓  1 [chromium] › course/lessons/39-02-jenkins-and-gitlab-ci-as-the-docs-show-them/smoke.spec.ts:14:3 › smoke › store catalog (95ms)
  2 passed (1.0s)

Running 2 tests using 2 workers, shard 2 of 2
  ✓  2 [chromium] › course/lessons/39-02-jenkins-and-gitlab-ci-as-the-docs-show-them/smoke.spec.ts:31:3 › smoke › orders list (164ms)
  ✓  1 [chromium] › course/lessons/39-02-jenkins-and-gitlab-ci-as-the-docs-show-them/smoke.spec.ts:22:3 › smoke › dashboard (187ms)
  2 passed (1.1s)
```

`.gitlab-ci.yml` parses as YAML (PyYAML, 2026-12-12). On the laptop: `python3 course/tools/verify-lesson.py <folder>`:
`VERIFY PASS` on 2026-12-12 (4 passed (990ms), chromium).

## Deliberate failure

None.

## VERIFY

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126779172 (2026-12-13), `.github/workflows/lesson-39-2-jenkins-gitlab-steps.yml`. NOT Jenkins or GitLab: the Jenkinsfile's commands (`4 passed (2.2s)`) and the GitLab script with CI_NODE_INDEX 1 and 2 of 2 (`shard 1 of 2` and `shard 2 of 2`, 2 passed each) in the same image on GitHub Actions, limited to this lesson's folder. Log lines in `ci-run.txt`.
- Resolved: both files follow `docs/src/ci.md` at tag v1.66.0 (the source of https://playwright.dev/docs/ci):
  Jenkins `agent { docker { image 'mcr.microsoft.com/playwright:v1.66.0-noble' } }`, stage `e2e-tests`,
  `sh 'npm ci'`, `sh 'npx playwright test'`; GitLab `stages: - test`, job `tests` with `image:`, and the sharding
  form `parallel: 7` with `npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL` (here `parallel: 2`). GitLab
  names parallel jobs `job_name 1/N` to `job_name N/N` (same page).
- Resolved: the GitLab `parallel: matrix:` form (`PROJECT`, `SHARD`) is on the same page; not used here.
- Open (needs accounts): one real Jenkins run and one real GitLab pipeline run for the "Run" part of the outline.
  Nothing here was run on Jenkins or GitLab. The Jenkins agent needs Docker and the Docker Pipeline plugin.
- Open: how Jenkins triggers on a commit is not in the research files; leave it out or read the Jenkins docs.
- Open: the `Jenkinsfile` was not linted (no Jenkins here); `.gitlab-ci.yml` was only parsed as YAML, not checked
  with GitLab's CI lint.
- Resolved: a first draft used a guessed store search name ("Find a product", which is the sign-in page's box);
  the real `/shop` page has heading "Shop" and searchbox "Search products" (read from the failing run's page snapshot).
