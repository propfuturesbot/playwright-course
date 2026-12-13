import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { startMcp } from '../_shared/mcp-client';

const cli = require.resolve('@playwright/test/cli');
// Help text with its wrapped lines joined back together.
const help = (...args: string[]) =>
  execFileSync(process.execPath, [cli, ...args]).toString()
    .replace(/\n {20,}/g, ' ');
const login = 'http://localhost:4100/login';

// Facts 2 and 3, from each tool's own help text.
test('defaults: headed or headless, kept or not', () => {
  const mcp = help('mcp', '--help');
  const open = help('cli', 'open', '--help');
  for (const flag of ['--headless', '--isolated']) {
    const line = mcp.split('\n').find((l) => l.includes(flag))!;
    console.log(`MCP ${line.trim().replace(/ {2,}/, ': ')}`);
  }
  for (const flag of ['--headed', '--persistent']) {
    const line = open.split('\n').find((l) => l.includes(flag))!;
    console.log(`CLI ${line.trim().replace(/ {2,}/, ': ')}`);
  }
  expect(mcp).toContain('headed by default');
  expect(open).toContain('use persistent browser profile');
});

// Facts 1 and 4: the same task, opening Orderly's login page.
test('MCP: core tools first, more on request', async ({}, info) => {
  const mcp = await startMcp([], info.outputPath('mcp'));
  const tools = await mcp.listTools();
  console.log(`MCP: ${tools.length} tools, ` +
    `${JSON.stringify(tools).length} chars of schemas`);
  const page = await mcp.call('browser_navigate', { url: login });
  console.log(`MCP open /login: ${page.text.length} chars back`);
  mcp.close();

  const more = await startMcp(['--caps=vision,pdf,devtools'],
    info.outputPath('caps'));
  const all = await more.listTools();
  console.log(`with --caps: ${all.length} tools`);
  more.close();
  expect(page.isError).toBe(false);
});

test('CLI: every command, a short answer', async ({}, info) => {
  const cwd = info.outputPath('cli');
  fs.mkdirSync(cwd, { recursive: true });
  const run = (...args: string[]) =>
    execFileSync(process.execPath,
      [cli, 'cli', '-s=lesson', ...args], { cwd }).toString();

  const commands = help('cli', '--help').split('\n')
    .filter((line) => /^ {2}[a-z][a-z-]* /.test(line));
  console.log(`CLI: ${commands.length} commands, no schemas`);
  const status = run('open', login, '--browser=chromium');
  console.log(`CLI open /login: ${status.length} chars back`);
  run('close');
  expect(status).toContain('Page Title: Sign in');
});
