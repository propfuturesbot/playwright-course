import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// Answers backed by files from Part 10 of this course.
const lessons = path.join(__dirname, '..');
const read = (file: string) =>
  fs.readFileSync(path.join(lessons, file), 'utf8');

test('an agent reads the page as a tree', async ({ page }) => {
  await page.goto('/login');
  // The same kind of tree Playwright MCP sends the agent.
  const tree = await page.getByRole('main').ariaSnapshot();
  console.log(tree.split('\n').slice(0, 9).join('\n'));

  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - textbox "Email"
    - textbox "Password"
    - button "Sign in"
  `);
  // Vision mode is opt-in: a capability you switch on.
  const vision = read('47-03-accessibility-snapshots-and-refs-' +
    'and-when-vision-mode-is-needed/vision.mcp.json');
  expect(vision).toContain('--caps=vision');
});

test('the healer may skip a test: a risk', () => {
  const card = read('49-01-init-agents-and-what-it-writes/' +
    'loop-claude/.claude/agents/playwright-test-healer.md');
  const rule = card.split('\n').find((l) => l.includes('fixme'));
  console.log(rule);

  expect(rule).toContain('test.fixme()');
});

test('the handbook: one text, short', () => {
  const dir = '50-02-writing-the-handbook-what-belongs-in-' +
    'it-and-what-does-not/';
  const claude = read(dir + 'CLAUDE.md');
  const agents = read(dir + 'AGENTS.md');
  console.log(`AGENTS.md: ${agents.split('\n').length} lines`);

  expect(claude).toContain('@AGENTS.md');
  expect(agents).toContain('npm run check');
  expect(agents.split('\n').length).toBeLessThan(200);
});

test('a person still merges', () => {
  const settings = JSON.parse(read('52-03-guardrails-' +
    'permissions-and-what-stays-human/settings.json'));
  console.log(`denied: ${settings.permissions.deny[0]}`);

  expect(settings.permissions.deny).toContain(
    'mcp__github__merge_pull_request',
  );
});
