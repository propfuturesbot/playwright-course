# 53.2 Build: your suite against the buggy build

- **Type:** demo
- **Code:** `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

NOT DONE. The lecture points the suite at Orderly's buggy build through configuration and follows one real
failure to its cause. Orderly has no buggy build: nothing in `app/` handles `?build=buggy` (checked 2026-12-12;
`app/SPEC.md` lists it under "Later slices"). How the build is selected (query string, env var, second server)
decides the config entry, so no project can be written yet. `playwright.config.ts` is named because the buggy-build
project will be added to it.

## Commands on camera

None yet.

## Deliberate failure

None.

## VERIFY

- Resolved: the buggy build is absent on 2026-12-12.
- Open: build the buggy build with its planted defects, agree with the owner which one defect the lecture shows,
  add the config entry, and record both runs and the trace of that failure.
