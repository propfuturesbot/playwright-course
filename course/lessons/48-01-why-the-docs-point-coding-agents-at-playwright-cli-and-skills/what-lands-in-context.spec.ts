import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { startMcp } from '../_shared/mcp-client';

const cli = require.resolve('@playwright/test/cli');
const login = 'http://localhost:4100/login';

test('MCP: every tool schema, every session', async ({}, info) => {
  const mcp = await startMcp([], info.outputPath('mcp'));
  const tools = await mcp.listTools();
  const size = JSON.stringify(tools).length;
  console.log(`MCP tools: ${tools.length} schemas, ${size} chars`);
  expect(tools.length).toBeGreaterThan(20);
  mcp.close();
});

test('CLI: a short status and a file link', async ({}, info) => {
  const cwd = info.outputPath('cli');
  fs.mkdirSync(cwd, { recursive: true });
  const run = (...args: string[]) =>
    execFileSync(process.execPath,
      [cli, 'cli', '-s=lesson', ...args], { cwd }).toString();

  const status = run('open', login, '--browser=chromium');
  console.log(status);
  console.log(`CLI status: ${status.length} chars`);

  // The snapshot waits in a file; the agent opens it if needed.
  const link = status.match(/\]\((.+\.yml)\)/)![1];
  const file = fs.readFileSync(path.join(cwd, link), 'utf8');
  console.log(`snapshot file: ${file.length} chars, not printed`);
  expect(file).toContain('textbox "Email"');
  run('close');
});

test('the skill: a manual on the shelf', () => {
  const skill = path.join(path.dirname(require.resolve(
    'playwright-core/package.json')),
  'lib/tools/skills/playwright-cli/SKILL.md');
  const text = fs.readFileSync(skill, 'utf8');
  console.log(text.split('\n').slice(0, 3).join('\n'));
  console.log(`SKILL.md: ${text.length} chars, read when needed`);
  expect(text).toContain('name: playwright-cli');
});
