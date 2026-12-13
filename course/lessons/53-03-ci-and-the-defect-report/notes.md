# 53.3 CI and the defect report

- **Type:** demo
- **Code:** `capstone-ci.yml`, `DEFECT-REPORT-TEMPLATE.md`, `defect-report.md`, `defect-report.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The capstone suite of 53.2 in GitHub Actions against both builds: a matrix job (`build: [normal, buggy]`) where the
buggy job has `continue-on-error`, so the run stays green while that job shows red, and both upload their HTML
report and traces (`report-normal`, `report-buggy`). `defect-report.md` is the report a developer can act on, in the
shape of `DEFECT-REPORT-TEMPLATE.md`; `defect-report.spec.ts` checks every defect has every field, numbered steps, and
a run link.

`capstone-ci.yml` and `.github/workflows/lesson-53-3-capstone.yml` are identical; only `workflow_dispatch`.

## Commands on camera

```sh
gh workflow run lesson-53-3-capstone.yml
npx playwright test course/lessons/53-03-ci-and-the-defect-report
```

Real results on 2026-12-13:

- Run 49135890260: success, but the artifacts were empty (reports written outside the lesson folder). Fixed in
  `capstone.config.ts` (53.2) with `outputDir` and `outputFolder`.
- Run 49136083947: **success**; job `suite (normal)` success (`2 passed`), job `suite (buggy)` failure (`1 failed`,
  `1 passed (8.1s)`: `Expected: "$13.50"`, `Received: "$4.50"`); artifacts `report-buggy` (1.4 MB) and
  `report-normal` (196 KB).
- `npx playwright test` on this folder: `3 passed`.

## Deliberate failure

The buggy job is expected to fail.

## VERIFY

- Resolved: action versions as in the course's other lesson workflows (`checkout@v6`, `setup-node@v6`,
  `upload-artifact@v5`).
