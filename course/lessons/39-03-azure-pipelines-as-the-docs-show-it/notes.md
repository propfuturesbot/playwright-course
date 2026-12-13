# 39.3 Azure Pipelines, as the docs show it

- **Type:** demo
- **Code:** `azure-pipelines.yml`, `azure.config.ts`, `smoke.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The docs' Azure Pipelines file with the "Uploading playwright-report folder" additions: `PublishTestResults@2` reads
a JUnit file for the Tests tab and `PublishPipelineArtifact@1` uploads the HTML report, both with
`condition: succeededOrFailed()` so they run when tests fail. `azure.config.ts` adds the `junit` reporter the docs
require (`outputFile: 'test-results/e2e-junit-results.xml'`) next to `html`. Paths in the pipeline point at the lesson
folder because reporters write next to the config file.

## Commands on camera

The pipeline's test step, run locally from the repository root:

```sh
npx playwright test -c course/lessons/39-03-azure-pipelines-as-the-docs-show-it/azure.config.ts
```

Real result on 2026-12-12: `4 passed (1.2s)`, and the lesson folder then holds `test-results/e2e-junit-results.xml`
(where `PublishTestResults@2` looks) and `playwright-report/` (what `PublishPipelineArtifact@1` uploads). The JUnit
file starts:

```xml
<testsuites id="" name="" tests="4" failures="0" skipped="0" errors="0" time="1.085865">
<testsuite name="smoke.spec.ts" timestamp="2026-12-13T00:05:57.789Z" hostname="" tests="4" failures="0" skipped="0" time="0.433" errors="0">
<testcase name="smoke › sign-in page" classname="smoke.spec.ts" time="0.084">
```

The pipeline itself was not run (no Azure DevOps organisation, see VERIFY); the YAML parses (PyYAML).
With the repo config: `python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (4 passed (961ms), chromium).

Note found on the way: the html reporter's DEFAULT folder is relative to the working directory (a first run put the
report in the repository root), while `outputFolder` and the junit `outputFile` given in the config land next to the
config file. That is why the config names `outputFolder: 'playwright-report'` explicitly.

## Deliberate failure

None.

## VERIFY

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126781348 (2026-12-13), `.github/workflows/lesson-39-3-azure-steps.yml`. NOT Azure Pipelines: the pipeline's steps on GitHub Actions with Node 22, `4 passed (2.9s)`; artifacts `e2e-junit-results` and `playwright-report` stand in for the two publish tasks. Log lines in `ci-run.txt`.
- Resolved: `azure-pipelines.yml` follows "Uploading playwright-report folder with Azure Pipelines" in
  `docs/src/ci.md` at tag v1.66.0: `UseNode@1` with `version: '22'`, `npm ci`, `npx playwright install --with-deps`,
  `npx playwright test` with `env: CI: 'true'`, `PublishTestResults@2` (`searchFolder`, `testResultsFormat: 'JUnit'`,
  `testResultsFiles: 'e2e-junit-results.xml'`, `mergeTestResults`, `failTaskOnFailedTests`, `testRunTitle`) and
  `PublishPipelineArtifact@1` (`targetPath`, `artifact`, `publishLocation: 'pipeline'`), both with
  `condition: succeededOrFailed()`; the junit reporter line is the docs' own. Changes: Orderly's install and build
  step, `install --with-deps chromium` (the lesson runs chromium only), the lesson config, and lesson paths.
- Resolved: the docs' sharding form is `strategy.matrix` with `project` and `shard` and
  `npx playwright test --project=$(project) --shard=$(shard)`; the containerized form uses
  `container: mcr.microsoft.com/playwright:v1.66.0-noble` (same page). Not used in the file.
- Resolved: the JUnit file is written where the pipeline looks for it (real run above). The YAML parses (PyYAML).
- Open (needs an Azure DevOps organisation): one real pipeline run with its Tests tab and the `playwright-report`
  artifact; confirm `UseNode@1` with `'22'` there. Nothing was run on Azure.
