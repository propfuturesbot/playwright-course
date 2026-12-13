import { test, expect } from '@playwright/test';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const repo = path.join(__dirname, '../../..');
const pkg = JSON.parse(
  fs.readFileSync(path.join(repo, 'package.json'), 'utf8'));
const dev: Record<string, string> = pkg.devDependencies;

test('two parts: a reporter and a report tool', async () => {
  await test.step('the reporter writes results', () => {
    console.log(`allure-playwright ${dev['allure-playwright']}`);
    expect(dev['allure-playwright']).toBeDefined();
  });

  await test.step('the tool builds the report', () => {
    console.log(`allure ${dev.allure}`);
    expect(dev.allure).toBeDefined();
  });
});

test('the report tool is Allure 3, from npm', async () => {
  const version = execSync('npx allure --version', {
    cwd: repo, encoding: 'utf8',
  }).trim();
  console.log(`npx allure --version: ${version}`);
  // Allure 2 would be a Java tool with a 2.x version.
  expect(version).toMatch(/^3\./);
});

test('Allure 3 needs Node 22.18 or newer', async () => {
  const [major, minor] = process.versions.node
    .split('.').map(Number);
  console.log(`node ${process.versions.node}`);
  expect(major > 22 || (major === 22 && minor >= 18)).toBe(true);
});
