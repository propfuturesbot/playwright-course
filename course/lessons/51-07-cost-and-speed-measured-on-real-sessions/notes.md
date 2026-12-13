# 51.7 Cost and speed, measured on real sessions

- **Type:** demo
- **Code:** `figures.spec.ts`, `FIGURES.md`, `sessions/s1-triage.json`, `sessions/s2-mcp.json`, `sessions/s4-cli.json`
- **Playwright:** 1.66.0

## What it demonstrates

The token, time and cost figures of real agent sessions, logged before any figure is shown. `sessions/*.json` are
the results Claude Code printed at the end of each session (`claude -p ... --output-format json`, trimmed to the
figures, the prompt and the answer). `FIGURES.md` is the table; `figures.spec.ts` checks every row against its log.

## Commands on camera

Run on 2026-12-13 in a scratch clone of this repository (Claude Code 2.1.332, model `claude-sonnet-5-5`,
`--setting-sources project`, the course handbook from 50.2, the `triage-failure` skill from 50.5, the
`playwright-cli` skill from `npx playwright cli install --skills`), each with a budget cap:

```sh
claude -p "<triage prompt>" --output-format json ...            # s1-triage (51.5)
claude -p "<task>" --output-format json --mcp-config mcp-headless.json --allowedTools mcp__playwright   # s2-mcp
claude -p "<task>" --output-format json --allowedTools "Bash(npx playwright cli:*)" ...                # s3-cli, s4-cli
npx playwright test course/lessons/51-07-cost-and-speed-measured-on-real-sessions
```

The task of s2 to s4: sign in to Orderly as the viewer and report the dashboard heading and the four stat card labels.
`sessions/mcp-headless.json` is the 47.2 server config with `--headless --isolated` added.

Real figures (all four sessions run; total 0.46 USD):

| Session | Way | Turns | Seconds | Tokens in | Tokens out | USD |
|---|---|---|---|---|---|---|
| s1-triage | files and trace text | 22 | 47.6 | 543551 | 5492 | 0.199 |
| s2-mcp | Playwright MCP | 7 | 12.9 | 219463 | 581 | 0.089 |
| s3-cli | playwright-cli | 6 | 11.2 | 195398 | 673 | 0.081 |
| s4-cli | playwright-cli | 7 | 19.4 | 239707 | 768 | 0.091 |

s3-cli found Orderly down (connection refused, another run had stopped the server) and stopped without starting it;
s4-cli is the same task with Orderly up. On this one short task MCP and the CLI cost about the same (0.089 and
0.091 USD); most input tokens are cache reads. Say only that; one task is not a benchmark.

`npx playwright test` on this folder: `2 passed (346ms)`.

## Deliberate failure

None.

## VERIFY

- Resolved: every number above comes from `sessions/*.json`; `figures.spec.ts` fails if the table drifts.
- Open: the outline also names sessions of 47.7, 48.4 and 51.1; those were not run (spend was capped at five short
  sessions). Do not show figures for them.
