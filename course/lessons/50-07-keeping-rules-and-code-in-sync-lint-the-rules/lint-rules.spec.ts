import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const lint = (file?: string) =>
  spawnSync(
    'node',
    [`${__dirname}/lint-rules.mjs`, ...(file ? [file] : [])],
    { encoding: 'utf8' },
  );

test('the handbook names only things that exist', () => {
  const result = lint();
  expect(result.stdout).toContain('ok: every command and path');
  expect(result.status).toBe(0);
});

test('a renamed script turns the check red', ({}, testInfo) => {
  const stale = testInfo.outputPath('AGENTS.md');
  const rules = readFileSync(`${__dirname}/AGENTS.md`, 'utf8');
  writeFileSync(
    stale,
    rules.replace('npm run test:lessons', 'npm run test:e2e'),
  );

  const result = lint(stale);

  expect(result.stdout).toContain(
    'names "npm run test:e2e", which is not in package.json',
  );
  expect(result.status).toBe(1);
});
