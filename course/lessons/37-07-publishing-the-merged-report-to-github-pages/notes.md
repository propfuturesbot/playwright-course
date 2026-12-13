# 37.7 Publishing the merged report to GitHub Pages

- **Type:** demo
- **Code:** `pages.yml`, `pages-merge.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The 37.4 pipeline (four blob shards, one merge) gets a third job that publishes the merged HTML report on
GitHub Pages, so the team gets a link instead of a zip. The merge job writes the report with
`pages-merge.config.ts`, moves it to a short `site` folder, and hands it to `actions/configure-pages` and
`actions/upload-pages-artifact`; the `deploy` job runs `actions/deploy-pages` with `pages: write` and
`id-token: write` in the `github-pages` environment, and its URL is the step output `page_url`. The Pages part
is GitHub's recipe, not Playwright's: the Playwright docs show Azure Storage for hosting a report.

## Commands on camera

The part that runs locally is the merge that builds the site (blob zips from the 37.4 run):

```sh
cd course/lessons/37-07-publishing-the-merged-report-to-github-pages
npx playwright merge-reports -c pages-merge.config.ts ../37-04-the-blob-reporter-and-merge-reports/all-blob-reports
ruby -ryaml -e 'YAML.load_file(ARGV[0])' pages.yml
```

Real result on 2026-12-12: exit 0, output ending in `building final report` / `finished building report`, and
`playwright-report/index.html` in the lesson folder. The YAML parse printed no error. The workflow and the
Pages deployment were not run (see Open). Delete the local `playwright-report/` afterwards (git-ignored).

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY, action versions): https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
  fetched 2026-12-12 shows `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4` (`with: path`),
  `actions/deploy-pages@v4` with `id: deployment`, permissions `contents: read`, `pages: write`,
  `id-token: write`, and `environment: name: github-pages, url: ${{steps.deployment.outputs.page_url}}`.
  Those versions are used. Newer majors exist (research/04 section 8: v6 / v5 / v5); not used, because the
  docs page shows these.
- Resolved: the Playwright docs do not cover GitHub Pages (research/04 section 8); the shard and merge jobs
  follow https://playwright.dev/docs/test-sharding as in 37.4.
- Resolved: a real run on GitHub with the Pages source set to "GitHub Actions": run 49140994963 (below); the run
  page ends with the Pages link and the merged report opens from it.
- Open: Pages on a private repository may need a paid plan (research/04: UNVERIFIED). Check before recording.
- Open: a published report is public on a public repo; reports can contain secrets from logs, request bodies
  and traces (36.7). Say it on camera.
- Open: the outline wants a trace opening from the published report. `blob.config.ts` (37.4) records no
  traces, so the report has none; recording needs a run with `--trace on` (a `test` CLI option) on the shards.

## Real run on GitHub (2026-12-13)

Copied to `.github/workflows/lesson-37-7-pages.yml` (manual trigger only).

Successful run, after the owner set Settings > Pages > Source to "GitHub Actions":
https://github.com/propfuturesbot/playwright-course/actions/runs/49140994963 (success). Four shards (38-45 s), merge-reports
(24 s) and deploy (11 s) passed; the deploy log says "Reported success!" and "Evaluated environment url:
https://propfuturesbot.github.io/playwright-course/", which serves the merged HTML report (10 passed, 1 skipped).
gh output in `ci-run.txt`; recorded by `course/video/captures/37-07/`.

First run, before Pages was enabled: https://github.com/propfuturesbot/playwright-course/actions/runs/49127021529 (failure). The four
shards and the merge passed; `actions/configure-pages@v5` stopped with "Get Pages site failed. Please verify that the
repository has Pages enabled and configured to build using GitHub Actions ...", so upload-pages-artifact was skipped
and deploy failed with "No artifacts named "github-pages" were found". This repository's Pages source is not set
(`GET /repos/.../pages` was 404 then). Also seen:
`deploy` has `if: ${{ !cancelled() }}`, so it starts even when merge-reports failed. GitHub's docs page
(using-custom-workflows-with-github-pages) says Pages is available in public repositories with GitHub Free, and that
custom workflows must first be enabled for the repository.
