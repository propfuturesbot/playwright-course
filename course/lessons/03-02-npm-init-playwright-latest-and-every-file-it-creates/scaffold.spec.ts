import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The files `npm init playwright@latest` created on
// 2026-12-12, saved as .txt in ./scaffold. These checks back
// every claim the lecture makes about them.
const read = (name: string) =>
  readFileSync(join(__dirname, 'scaffold', name), 'utf8');

test('the config: tests folder, html report, 3 browsers', () => {
  const config = read('playwright.config.ts.txt');
  expect(config).toContain("testDir: './tests'");
  expect(config).toContain("reporter: 'html'");
  expect(config).toContain("trace: 'on-first-retry'");
  expect(config).toContain('retries: process.env.CI ? 2 : 0');
  for (const name of ['chromium', 'firefox', 'webkit']) {
    expect(config).toContain(`name: '${name}'`);
  }
  // No `headless` line: tests run headless by default.
  expect(config).not.toContain('headless');
});

test('package.json: one dev dependency to run tests', () => {
  const pkg = JSON.parse(read('package.json.txt'));
  expect(Object.keys(pkg.devDependencies)).toEqual([
    '@playwright/test',
    '@types/node',
  ]);
});

test('the workflow installs browsers with --with-deps', () => {
  const workflow = read('playwright.yml.txt');
  expect(workflow).toContain('npx playwright install --with-deps');
  expect(workflow).toContain('npx playwright test');
  expect(workflow).toContain('name: playwright-report');
});
