import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// Reads the files `init-agents` really wrote (loop-claude and
// loop-vscode, copied byte for byte from two empty folders).
const claude = path.join(__dirname, 'loop-claude');
const vscode = path.join(__dirname, 'loop-vscode');
const agents = ['planner', 'generator', 'healer'];
const json = (file: string) =>
  JSON.parse(fs.readFileSync(file, 'utf8'));

test('--loop=claude: three agents, an MCP file, a seed', () => {
  for (const a of agents) {
    const card = path.join(claude, '.claude/agents',
      `playwright-test-${a}.md`);
    expect(fs.existsSync(card)).toBe(true);
  }
  expect(fs.existsSync(path.join(claude, '.mcp.json'))).toBe(true);
  expect(fs.existsSync(path.join(claude, 'specs/README.md')))
    .toBe(true);
  expect(fs.existsSync(path.join(claude, 'seed.spec.ts')))
    .toBe(true);
});

test('both MCP files start the bundled test server', () => {
  const a = json(path.join(claude, '.mcp.json'));
  const b = json(path.join(vscode, '.vscode/mcp.json'));
  const bundled = ['playwright', 'run-test-mcp-server'];

  // Same server, different key: mcpServers vs servers.
  expect(a.mcpServers['playwright-test'].args).toEqual(bundled);
  expect(b.servers['playwright-test'].args).toEqual(bundled);
});

test('the planner card lists its tools', () => {
  const card = fs.readFileSync(path.join(claude,
    '.claude/agents/playwright-test-planner.md'), 'utf8');

  expect(card).toContain('name: playwright-test-planner');
  expect(card).toContain('mcp__playwright-test__planner_save_plan');
  expect(card).not.toContain('@playwright/mcp');
});
