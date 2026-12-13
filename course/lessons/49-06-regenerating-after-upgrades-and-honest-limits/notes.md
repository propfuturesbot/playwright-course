# 49.6 Regenerating after upgrades, and honest limits

- **Type:** demo
- **Code:** `regenerate.spec.ts`, `v1.58.2/.claude/agents/playwright-test-planner.md`, `v1.66.0/.claude/agents/playwright-test-planner.md`
- **Playwright:** 1.66.0 (cards also from 1.58.2)

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

A real upgrade diff of the test agents' definitions. `npx playwright init-agents --loop=claude` was run in two
empty folders, once with an install of Playwright 1.58.2 and once with 1.66.0; the three agent cards each wrote
are copied byte for byte into `v1.58.2/.claude/agents/` and `v1.66.0/.claude/agents/` (the other files it wrote,
`.mcp.json`, `seed.spec.ts` and `specs/README.md`, were identical and are not copied). The first test prints the
diff: the planner's tool list lost `browser_run_code` and gained `browser_network_request` and
`browser_run_code_unsafe`; the healer gained `browser_network_request`; the generator's tools are the same, and
one line of its example was fixed (`async { page } =>` became `async ({ page }) =>`). The second test asks the
1.66.0 test server (`npx playwright run-test-mcp-server`, the server the cards use) for its tools: 92, without
`browser_run_code`. The 1.58.2 planner card asks for that missing tool; the regenerated card asks for none.

Same diff for other versions, run the same day: 1.63.0 to 1.66.0 changes only the generator line; 1.64.1 and
1.65.2 to 1.66.0 change nothing.

## Commands on camera

```sh
npx playwright test course/lessons/49-06-regenerating-after-upgrades-and-honest-limits --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS):

```text
Running 2 tests using 1 worker
planner: - browser_run_code + browser_network_request, browser_run_code_unsafe
generator: - none + none
  - test('Add Valid Todo', async { page } => {
  + test('Add Valid Todo', async ({ page }) => {
healer: - none + browser_network_request
  ✓  1 [chromium] › …/regenerate.spec.ts:17:1 › the diff after regenerating (3ms)
1.66.0 test server: 92 tools
v1.58.2 planner asks for missing: browser_run_code
v1.66.0 planner asks for missing: none
  ✓  2 [chromium] › …/regenerate.spec.ts:65:1 › an old card names a tool that is gone (232ms)
  2 passed (950ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: "should be regenerated whenever Playwright is updated to pick up new tools and instructions"
  (https://playwright.dev/docs/test-agents).
- Resolved: both `init-agents` runs printed the same file list (as in 49.1) and `✅ Done.`.
- Open: what an agent does when its card names a missing tool is not tested here; the lecture only shows that the
  name is missing. The Orderly repo upgrade itself (bump, init-agents in the repo, seed re-run) is not recorded.
