import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { signIn } from '../_shared/sign-in';
import { startMcp } from '../_shared/mcp-client';

// Everything below lands in the agent's context: its desk.
// We measure each item in characters.
const handbook = path.join(__dirname, '..', '50-02-writing-the-'
  + 'handbook-what-belongs-in-it-and-what-does-not');

test('rule files: loaded every session', () => {
  const claude = fs.readFileSync(
    path.join(handbook, 'CLAUDE.md'), 'utf8');
  // CLAUDE.md pulls the shared handbook in with one line.
  expect(claude).toContain('@AGENTS.md');
  const agents = fs.readFileSync(
    path.join(handbook, 'AGENTS.md'), 'utf8');
  console.log(agents.split('\n')[0]);
  console.log(`rules: ${claude.length + agents.length} chars`);
});

test('tools: every MCP schema', async ({}, info) => {
  const mcp = await startMcp([], info.outputPath('mcp'));
  const tools = await mcp.listTools();
  console.log(`tools: ${tools.length} from Playwright MCP, ` +
    `${JSON.stringify(tools).length} chars`);
  expect(tools.map((tool) => tool.name)).toContain(
    'browser_snapshot',
  );
  mcp.close();
});

test('one page, read back as text', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(table).toBeVisible();

  const snapshot = await page.locator('body').ariaSnapshot();
  console.log(snapshot.split('\n').slice(0, 6).join('\n'));
  console.log(`/customers: ${snapshot.length} chars`);
});
