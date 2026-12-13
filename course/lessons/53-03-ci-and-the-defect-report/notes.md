# 53.3 CI and the defect report

- **Type:** demo
- **Code:** `.github/workflows/ci.yml`
- **Playwright:** 1.66.0

## What it demonstrates

NOT DONE. The workflow has one job for the normal build that must pass and one for the buggy build that is
expected to fail, plus a defect report of what the buggy job found. Orderly has no buggy build (see 53.2), so the
second job and the report have nothing real to run against. `.github/workflows/ci.yml` is the repository's
workflow the capstone workflow will be built from.

## Commands on camera

None yet.

## Deliberate failure

None.

## VERIFY

- Resolved: the buggy build is absent on 2026-12-12.
- Open: after the buggy build exists, add the expected-to-fail job (both jobs upload the HTML report), write the
  defect report template, run it on GitHub Actions and record the run and the report opened from its artifact.
