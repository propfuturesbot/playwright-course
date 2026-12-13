import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The course's real rule files, written in 50.2 and 50.6.
const lessons = path.join(__dirname, '..');
const read = (...p: string[]) =>
  fs.readFileSync(path.join(lessons, ...p), 'utf8');
const claudeDir = '50-02-writing-the-handbook-what-belongs-'
  + 'in-it-and-what-does-not';
const toolsDir = '50-06-the-same-rules-for-copilot-and-cursor';
const rulesOf = (text: string) =>
  text.split('\n').filter((line) => /^\d+\. /.test(line));

test('CLAUDE.md points, AGENTS.md holds the rules', () => {
  const claude = read(claudeDir, 'CLAUDE.md');
  const agents = read(claudeDir, 'AGENTS.md');
  console.log(claude);

  // Claude Code imports the file an @ line names.
  expect(claude).toContain('\n@AGENTS.md\n');
  console.log(`AGENTS.md: ${rulesOf(agents).length} rules`);
  console.log(`CLAUDE.md: ${rulesOf(claude).length} rules`);
  expect(rulesOf(claude)).toHaveLength(0);
});

test('Copilot and Cursor files only point there', () => {
  const rules = rulesOf(read(toolsDir, 'AGENTS.md'));
  for (const file of [
    '.github/copilot-instructions.md',
    '.github/instructions/tests.instructions.md',
    '.cursor/rules/tests.mdc',
  ]) {
    const text = read(toolsDir, file);
    expect(text).toContain('`AGENTS.md`');
    for (const rule of rules) expect(text).not.toContain(rule);
    console.log(`${file}: points to AGENTS.md, 0 rules`);
  }
});

// A test written by the rules: rule 5, rule 3, rule 4.
test('a manager adds a customer', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.manager);

  await page.goto('/customers/new');
  await page
    .getByRole('textbox', { name: 'Name' })
    .fill('Noor Haddad');
  await page
    .getByRole('textbox', { name: 'Email' })
    .fill('noor.haddad@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('heading', { name: 'Noor Haddad' }),
  ).toBeVisible();
  await expect(page.getByText('Customer saved')).toBeVisible();
});
