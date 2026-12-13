# 37.4 The `blob` reporter and `merge-reports`

- **Type:** demo
- **Code:** `blob.config.ts`, `merge.config.ts`, `shards-and-merge.yml`
- **Playwright:** 1.66.0

## What it demonstrates

Four shards give four reports; managers want one. `blob.config.ts` uses the `blob` reporter on CI and `html`
locally (`reporter: process.env.CI ? ... : ...`, as the sharding docs show). Each matrix job uploads its
`blob-report` as `blob-report-<index>`; a `merge-reports` job downloads them all with `pattern:
blob-report-*` and `merge-multiple: true` and runs `npx playwright merge-reports`. `merge.config.ts` says where
the one HTML report goes and adds the `github` reporter once, here, instead of in every shard (37.5's caveat).
Locally the four shards run with `CI=1`, each blob zip is copied into `all-blob-reports/`, and the merge builds
one report with all ten tests and the skipped one.

## Commands on camera

From the repo root, the four CI-style shards (the blob reporter clears its folder each time, so each zip is
copied out, like the upload step does), then the merge from the lesson folder:

```sh
mkdir -p course/lessons/37-04-the-blob-reporter-and-merge-reports/all-blob-reports
CI=1 npx playwright test -c course/lessons/37-04-the-blob-reporter-and-merge-reports/blob.config.ts --shard=1/4
cp course/lessons/37-04-*/blob-report/*.zip course/lessons/37-04-*/all-blob-reports/
#   ... the same for --shard=2/4, 3/4, 4/4
cd course/lessons/37-04-the-blob-reporter-and-merge-reports
npx playwright merge-reports -c merge.config.ts ./all-blob-reports
npx playwright show-report playwright-report
```

Real results on 2026-12-12:

```text
CI shard 1/4: 3 passed (1.2s)               blob-report: report-1.zip
CI shard 2/4: 3 passed (2.0s)               blob-report: report-2.zip
CI shard 3/4: 2 passed (4.3s)               blob-report: report-3.zip
CI shard 4/4: 1 skipped, 2 passed (957ms)   blob-report: report-4.zip

merging reports from ~/Documents/playwright-course/course/lessons/37-04-the-blob-reporter-and-merge-reports/all-blob-reports
extracting: all-blob-reports/report-1.zip
extracting: all-blob-reports/report-2.zip
extracting: all-blob-reports/report-3.zip
extracting: all-blob-reports/report-4.zip
merging events
processing test events
building final report
::notice title=🎭 Playwright Run Summary::  1 skipped%0A  10 passed (9.7s)
finished building report
```

`playwright-report/index.html` was written in the lesson folder. The `::notice` line is the `github` reporter.
The 9.7 s is the four shards' time added up. `show-report` opens a browser and was not run here
(TODO(recording)). `all-blob-reports/`, `blob-report/` and `playwright-report/` are run output: delete them
before committing (`blob-report/` and `playwright-report/` are git-ignored, `all-blob-reports/` is not).

## Deliberate failure

None planned. Found while building it: passing `--reporter html,github` on the command line replaces the
config's reporters, and the HTML report then went to the repository root's `playwright-report/`, not the
lesson folder. That is why `github` sits in `merge.config.ts` and the command has no `--reporter`.

## VERIFY

- Resolved: `blob` reporter, default folder `blob-report`, file name with the shard number (`report-1.zip`
  ... seen in the real run), option `outputDir` ("Existing content is deleted before writing the new report"),
  on https://playwright.dev/docs/test-reporters (fetched 2026-12-12) and research/01 Reporters.
- Resolved: `merge-reports [dir]` with `-c, --config <file>` and `--reporter` from `npx playwright
  merge-reports --help` on 1.66.0; the docs use `--config=playwright.config.ts` for a merge config.
- Resolved: the merge job (`needs`, `if: ${{ !cancelled() }}`, `actions/download-artifact@v5` with `pattern`
  and `merge-multiple: true`, `upload-artifact@v5` with `name: blob-report-${{ matrix.shardIndex }}` and
  `retention-days: 1`, report artifact `html-report--attempt-${{ github.run_attempt }}`) from
  https://playwright.dev/docs/test-sharding (research/01 Sharding, research/04 section 8).
- Resolved: `github` only in the merge step, because with a matrix the annotations multiply (research/04
  section 8 gotchas).
- Open: whether `actions/upload-artifact` accepts the glob in `path: course/lessons/37-04-*/blob-report` (it
  is documented to take glob patterns; not run here). If not, spell the folder out.
- Open: the real Actions run: shard jobs, merge job log, downloaded report with tests from every shard.

## Real run on GitHub (2026-12-13)

Copied to `.github/workflows/lesson-37-4-merge-reports.yml` (manual trigger only). First run https://github.com/propfuturesbot/playwright-course/actions/runs/49126753768 failed in
merge-reports with `Error: No report files found in .../all-blob-reports`: with the glob `course/lessons/37-04-*/blob-report`
the upload kept the folder path inside the artifact, so the zips landed in subfolders. Resolved the Open point: the
path is now spelled out (`course/lessons/37-04-the-blob-reporter-and-merge-reports/blob-report`). Real run after the
fix: https://github.com/propfuturesbot/playwright-course/actions/runs/49127016094 (success): four shard jobs, merge-reports extracting report-1.zip to report-4.zip, the `github`
reporter's notice "1 skipped / 10 passed (24.6s)", artifacts blob-report-1..4 and html-report--attempt-1. gh output in
`ci-run.txt`. The local merge in the capture (`course/video/captures/37-04/`) uses `--reporter=blob` with
`PLAYWRIGHT_BLOB_OUTPUT_DIR=blob-report` instead of `CI=1`, because with `CI=1` the config's webServer would not reuse
the Orderly already running on the recording machine.
