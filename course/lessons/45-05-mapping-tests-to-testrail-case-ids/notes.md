# 45.5 Mapping tests to TestRail case IDs

- **Type:** demo
- **Code:** `case-ids.spec.ts`, `case-ids.config.ts`, `testrail-case-ids.yml`, `.github/workflows/lesson-45-5-testrail-case-ids.yml`
- **Playwright:** 1.66.0

Written 2026-12-13 now that a TestRail trial exists. Not yet run: needs the settings from 45.4 and real case IDs.

## What it demonstrates

Each title carries its TestRail case ID in square brackets (`[C1] the sign-in page of Orderly`), and the upload
uses `--case-matcher name` with `-n` (never create cases), as the trcli README recommends for fixed IDs. The config
has two projects (chromium, firefox), so every ID appears twice in the XML; `includeProjectInTestName: true` makes
the names `[chromium] [C1] ...` and `[firefox] [C1] ...`. The workflow input `mode` chooses `right`
(`-n --case-matcher name`) or `wrong` (`-y --case-matcher auto`, which creates new cases: the duplicates made on
purpose for the camera).

`C1` and `C2` are PLACEHOLDERS. Before the first `right` upload, create (or pick) two cases in the TestRail project,
put their real IDs in the two titles and commit that change.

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

Real result (two uploads, TestRail cases before and after): TODO: run once secrets are set.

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
- Open: which result TestRail keeps when the same case ID arrives twice in one upload (chromium and firefox): see
  it in the real run before narrating it.
- Open (outline): the `property` mode with a `test_id` annotation through the Xray JUnit reporter is untested end
  to end; do not present it as working.
