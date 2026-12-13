# 41.4 History and trends, and their limits

- **Type:** demo
- **Code:** `allurerc.mjs`, `history.config.ts`, `dashboard.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Allure 3 keeps history in one JSONL file at `historyPath` (`./history.jsonl` in this folder, git-ignored).
Each `generate` reads it and, with `appendHistory` (default `true`), appends the current run. `BREAK=1` makes
"open orders count" expect 17 (the seed has 16), so three runs give pass, fail, pass. `historyBaseUrl` (links to
older published reports) is named, not used: nothing is published here. For comparison, Allure 2 copies
`allure-report/history` into `allure-results/history` before generating and keeps up to 20 runs.

## Commands on camera

From the repository root, with `L=course/lessons/41-04-history-and-trends-and-their-limits`, three times (the
second with `BREAK=1`):

```sh
cd $L && rm -rf allure-results && npx playwright test -c history.config.ts
cd $L && npx allure generate allure-results --clean
wc -l $L/history.jsonl
```

then `npx allure open --port 9330 $L/allure-report`.

Real results on 2026-12-13: run 1 `3 passed`, `history.jsonl` 1 line; run 2 `1 failed` (open orders count:
`Expected substring: "17"`, `Received string: "Open orders16"`), `2 passed`, 2 lines; run 3 `3 passed`, 3 lines.
The report's Graphs view, "Status dynamics": three bars (two from history plus "Latest"), the middle one with a
red slice. The test's History tab lists the two earlier runs: the failure and the first pass.

`allure-playwright` never empties `allure-results/`; without the `rm -rf`, a second run would add its results to
the first run's. `--clean` empties `allure-report/` before writing.

Recorded by `course/video/captures/41-04/capture.spec.ts`.

## Deliberate failure

`BREAK=1` (never committed as failing): "open orders count" fails with the output above.

## VERIFY

- Resolved: `historyPath`, `appendHistory` and `historyBaseUrl` from https://allurereport.org/docs/v3/configure/
  and https://allurereport.org/docs/history-and-retries/ (read 2026-12-13); three real runs above.
- Resolved: Allure 2 history (copy the history folder, up to 20 runs) is from research/04-integrations.md; not run.
