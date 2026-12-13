# 45.5 Mapping tests to TestRail case IDs

- **Type:** demo
- **Code:** `case-ids.spec.ts`, `case-ids.config.ts`, `testrail-case-ids.yml`, `.github/workflows/lesson-45-5-testrail-case-ids.yml`
- **Playwright:** 1.66.0

Written 2026-12-13 now that a TestRail trial exists.

## What it demonstrates

Each title carries its TestRail case ID in square brackets (`[C49] the sign-in page of Orderly`), and the upload
uses `--case-matcher name` with `-n` (never create cases), as the trcli README recommends for fixed IDs. The config
has two projects (chromium, firefox), so every ID appears twice in the XML; `includeProjectInTestName: true` makes
the names `[chromium] [C49] ...` and `[firefox] [C49] ...`. The workflow input `mode` chooses `right`
(`-n --case-matcher name`) or `wrong` (`-y --case-matcher auto`, which creates new cases: the duplicates made on
purpose for the camera).

`C49` and `C48` are the real IDs of the two cases that 45.4's first upload created in the project Orderly (read in the
TestRail UI on 2026-12-13). In your own project, use your IDs.

`testrail-case-ids.yml` and `.github/workflows/lesson-45-5-testrail-case-ids.yml` are identical; only
`workflow_dispatch`.

## Setup (owner, once)

As 45.4: secret `TESTRAIL_API_KEY`; variables `TESTRAIL_HOST`, `TESTRAIL_USERNAME`, `TESTRAIL_PROJECT`; plus the
two real case IDs above.

## Commands on camera

```sh
gh workflow run lesson-45-5-testrail-case-ids.yml -f mode=wrong
gh workflow run lesson-45-5-testrail-case-ids.yml -f mode=right
```

Real results on 2026-12-13:

- Run 49159029288, `mode=right` (success): `4 passed (3.8s)` (chromium and firefox), then
  `trcli -n parse_junit --case-matcher name --title "Case IDs (right) 1"`: `Processed 2 test cases in section
  case-ids.spec.ts.` (twice), `Creating test run. Test run: ***/index.php?/runs/view/14`, `Submitted 4 test results in
  1.9 secs.` No case was created. In TestRail, run R14 has 2 tests (T107 "a seeded user signs in", T108 "the sign-in
  page of Orderly"), both Passed, and each test holds two results, one per browser (T108 checked): the same case
  ID twice in one upload gives one test with two results.
- Run 49159169865, `mode=wrong` (failure): `4 passed (4.5s)`, then `trcli -y parse_junit --case-matcher auto`:
  `Found 4 test cases not matching any TestRail case.` and `Error: Section duplicates detected in
  .../junit.xml. This will result to failure to upload all cases.` trcli stopped before creating anything: without
  the IDs it cannot tell the two browsers' copies apart. (The notes' expectation of duplicate cases did not happen.)

Local on 2026-12-13: the chromium project passed (2 tests); the firefox project could not launch Firefox in this
sandboxed session ("Could not find profile folder"), an environment limit, not the tests. The JUnit file held
`[chromium] [C1] the sign-in page of Orderly`, `[chromium] [C2] a seeded user signs in`, `[firefox] [C1] ...`,
`[firefox] [C2] ...`; trcli 1.16.1's own parser (`MatchersParser.parse_name_with_id`) read
`[chromium] [C1] the sign-in page of Orderly` as case `1`, and `[firefox] [C2] a seeded user signs in` as case `2`.

## Deliberate failure

The `wrong` mode above (a workflow input, not committed code).

## VERIFY

- Resolved: the bracket pattern from trcli 1.16.1's parser docstring (`[C123] my test case`,
  `module 1 [C123] my test case`); `[chromium]` is skipped because it is not C plus digits (checked above).
- Resolved (run 49159029288): the same case ID twice in one upload gives one test with two results.
- Open (outline): the `property` mode with a `test_id` annotation through the Xray JUnit reporter is untested end
  to end; do not present it as working.
