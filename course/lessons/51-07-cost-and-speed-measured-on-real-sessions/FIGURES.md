# Measured sessions

Every figure comes from `sessions/<id>.json`, the result Claude Code
printed at the end of each session (`--output-format json`).
`figures.spec.ts` checks this table against those files.

| Session | Way | Turns | Seconds | Tokens in | Tokens out | USD |
|---|---|---|---|---|---|---|
| s1-triage | files and trace text | 22 | 47.6 | 543551 | 5492 | 0.199 |
| s2-mcp | Playwright MCP | 7 | 12.9 | 219463 | 581 | 0.089 |
| s3-cli | playwright-cli | 6 | 11.2 | 195398 | 673 | 0.081 |
| s4-cli | playwright-cli | 7 | 19.4 | 239707 | 768 | 0.091 |

Tokens in = input + cache creation + cache read.
s3-cli found no Orderly on port 4100 (connection refused) and
stopped; s4-cli is the same task again with Orderly running.
