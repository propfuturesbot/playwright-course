# 49.1 `init-agents` and what it writes

- **Type:** demo
- **Code:** `init-agents-help.txt`, `loop-claude/.mcp.json`, `loop-claude/seed.spec.ts`, `loop-claude/specs/README.md`, `loop-claude/.claude/agents/playwright-test-planner.md`, `loop-claude/.claude/agents/playwright-test-generator.md`, `loop-claude/.claude/agents/playwright-test-healer.md`, `loop-vscode/.vscode/mcp.json`, `loop-vscode/seed.spec.ts`, `loop-vscode/specs/README.md`, `loop-vscode/.github/agents/playwright-test-planner.agent.md`, `loop-vscode/.github/agents/playwright-test-generator.agent.md`, `loop-vscode/.github/agents/playwright-test-healer.agent.md`, `loop-vscode/.github/workflows/copilot-setup-steps.yml`
- **Playwright:** 1.66.0

## What it demonstrates

`npx playwright init-agents --help` shows the six `--loop` choices of 1.66.0. The two folders are the files that
`--loop=claude` and `--loop=vscode` really wrote, copied byte for byte from two empty scratch folders: three agent
definitions (planner, generator, healer), an MCP file, a `specs/` folder for plans and a `seed.spec.ts`. Both MCP
files start `npx playwright run-test-mcp-server` under the name `playwright-test`, a server bundled with
Playwright, not `@playwright/mcp`. The Claude Code loop writes `.claude/agents/*.md` and `.mcp.json`
(`mcpServers`); the VS Code loop writes `.github/agents/*.agent.md`, `.vscode/mcp.json` (`servers`) and a
`copilot-setup-steps.yml` workflow.

## Commands on camera

Run in an empty folder, never in a repo you have not committed (it writes files).

```sh
npx playwright init-agents --help
npx playwright init-agents --loop=claude
npx playwright init-agents --loop=vscode
```

Real output of `npx playwright init-agents --loop=claude` on 2026-12-12, Playwright 1.66.0, in a folder with no
Playwright config:

```text
 🎭 Using project "" as a primary project
 📝 specs/README.md - directory for test plans
 🌱 seed.spec.ts - default environment seed file
 🤖 .claude/agents/playwright-test-generator.md - agent definition
 🤖 .claude/agents/playwright-test-healer.md - agent definition
 🤖 .claude/agents/playwright-test-planner.md - agent definition
 🔧 .mcp.json - mcp configuration
 ✅ Done.
```

Real output of `npx playwright init-agents --loop=vscode` on 2026-12-12 (first lines; it then prints a JSON block
to paste into GitHub > Settings > Copilot > Coding agent > MCP configuration):

```text
 🎭 Using project "" as a primary project
 📝 specs/README.md - directory for test plans
 🌱 seed.spec.ts - default environment seed file
 🤖 .github/agents/playwright-test-generator.agent.md - agent definition
 🤖 .github/agents/playwright-test-healer.agent.md - agent definition
 🤖 .github/agents/playwright-test-planner.agent.md - agent definition
 🔧 .vscode/mcp.json - mcp configuration
 🔧 .github/workflows/copilot-setup-steps.yml - GitHub Copilot setup steps

 🔧 TODO: GitHub > Settings > Copilot > Coding agent > MCP configuration
```

With a `playwright.config.ts` that has `testDir: './tests'` and a `chromium` project, the same command printed
`Using project "chromium" as a primary project` and wrote the seed to `tests/seed.spec.ts` (run on 2026-12-12).

The two generated seed files run as they are:

```sh
python3 course/tools/verify-lesson.py course/lessons/49-01-init-agents-and-what-it-writes
```

Real result on 2026-12-12 (Playwright 1.66.0, chromium, fresh Orderly on port 4100): `2 passed (770ms)`, then the lesson checker and the typecheck: `VERIFY PASS`.

```text
  ✓  [chromium] › loop-vscode/seed.spec.ts:4:3 › Test group › seed
  ✓  [chromium] › loop-claude/seed.spec.ts:4:3 › Test group › seed
  2 passed (770ms)
VERIFY PASS
```

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): the docs page lists four loops; the 1.66.0 binary lists six: `claude`, `codex`,
  `copilot`, `opencode`, `vscode`, `vscode-legacy` (`init-agents-help.txt`, captured 2026-12-12). Show `--help` on
  camera, not the docs list. The docs snippet that labels `--loop=vscode` as Claude Code is not repeated.
- Resolved: the test agents use `npx playwright run-test-mcp-server` (server name `playwright-test`), not
  `@playwright/mcp`. Their tool lists in the agent files are `mcp__playwright-test__*` tools such as
  `planner_setup_page`, `generator_setup_page`, `generator_write_test`, `test_run` and `test_debug`.
- Resolved: the generated healer definition says that when it is confident the test is correct it marks it
  `test.fixme()` with a comment (needed for 49.5).
- Resolved: VS Code v1.105 or newer is the one requirement the docs page states for the VS Code loop
  (https://playwright.dev/docs/test-agents, research/01 section 6).
- Noted, not fixed: the generated `copilot-setup-steps.yml` ends with `run: npx run build` under "Customize this
  step as needed". That is what 1.66.0 writes; say it must be edited.
- Open: the generated seeds import `expect` without using it; the repo's ESLint may flag that. Not shown as our code.
- Open: the files were generated in a scratch folder with no project; generating them in the course repo itself
  is left to recording day so the repo is not changed by this lesson.

## Lesson spec for the code walk (added 2026-12-13)

Owner rule: every lecture shows real code and a real run. `what-it-writes.spec.ts` reads the files `init-agents` wrote: the three Claude Code agent cards, `.mcp.json`, `specs/README.md` and `seed.spec.ts`; both MCP files start `npx playwright run-test-mcp-server` (key `mcpServers` vs `servers`); the planner card names itself, lists `mcp__playwright-test__planner_save_plan` and never mentions `@playwright/mcp`.

Real result on 2026-12-13: `npx playwright test course/lessons/49-01-init-agents-and-what-it-writes --project=chromium`: `5 passed (492ms)` (the two seeds and the three checks).
