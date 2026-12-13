# 41.5 Publishing Allure to GitHub Pages from Actions

- **Type:** demo
- **Code:** `allure-pages.yml`, `pages.config.ts`, `allurerc.mjs`, `orderly.spec.ts`, `.github/workflows/lesson-41-5-allure-pages.yml`, `ci-run.txt`, `ci-log.txt`
- **Playwright:** 1.66.0

## What it demonstrates

`allure-pages.yml` (copied unchanged to `.github/workflows/lesson-41-5-allure-pages.yml`, started by hand only):
`contents: write`, a concurrency group, then restore `history.jsonl` from the `gh-pages` branch
(`continue-on-error`, because the first run has no branch), run the tests, `npx allure generate`, copy
`history.jsonl` into the report, publish the report folder to `gh-pages` with `peaceiris/actions-gh-pages@v4`, and
upload it as an artifact. Allure's official Allure 3 recipe says it does not carry history between runs: the
restore and save steps are this course's build. `allure-framework/allure-action` (pull-request summary) is named
only.

## Commands on camera

`gh workflow run lesson-41-5-allure-pages.yml`, three times. Real runs on 2026-12-13, all `success`:

- 49127439892: the restore step failed as expected, `fatal: couldn't find remote ref gh-pages`; the publish created
  the `gh-pages` branch.
- 49127598398 and 49127609320: the restore step fetched `gh-pages`.

After the third run, `git show origin/gh-pages:history.jsonl | wc -l` prints 3, and the published report's
"Status dynamics" has three bars. `ci-run.txt` and `ci-log.txt` hold the real `gh run list` and restore-step logs.

GitHub Pages is on for the course repository with the source "GitHub Actions" (2026-12-13), and it serves 37.7's
Playwright report (`actions/deploy-pages`), not the `gh-pages` branch, so this lesson's Allure report has no public
link there. The recording serves the `gh-pages` branch locally with `npx allure open`: the same files Pages would
serve from the branch. A repository has one Pages source; serving this branch would need the source "Deploy from a
branch", which would replace 37.7's site: the two cannot both be the Pages source.

Recorded by `course/video/captures/41-05/capture.spec.ts` (the docs' GitHub Pages guide, the runs, the branch, the
report, the allure-action page).

## Deliberate failure

None. The first run's failed restore step is expected and does not fail the job.

## VERIFY

- Resolved: the Allure 3 GitHub Pages recipe and its no-history warning, https://allurereport.org/docs/guides/github-pages/
  (read 2026-12-13); three real runs above.
- Open (owner): enable GitHub Pages from the `gh-pages` branch to get a public link.
