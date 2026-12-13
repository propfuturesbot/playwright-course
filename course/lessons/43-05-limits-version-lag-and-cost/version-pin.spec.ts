import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// The real files of 43.2's BrowserStack run.
const repo = path.join(__dirname, '../../..');
const workflow = fs.readFileSync(path.join(repo,
  '.github/workflows/lesson-43-2-browserstack.yml'), 'utf8');
const yml = fs.readFileSync(path.join(__dirname, '..',
  '43-02-the-sdk-and-browserstack-yml-first-run-and-the-dashboard',
  'browserstack.yml'), 'utf8');

const minor = (version: string) => Number(version.split('.')[1]);

test('the grid runs a pinned, older Playwright', () => {
  const pkg = require.resolve('@playwright/test/package.json');
  const local = JSON.parse(fs.readFileSync(pkg, 'utf8')).version;
  const pinned = workflow.match(/@playwright\/test@([\d.]+)/)![1];
  console.log(`local: ${local}, BrowserStack: ${pinned}`);
  console.log(`lag: ${minor(local) - minor(pinned)} minor version`);

  expect(minor(pinned)).toBeLessThan(minor(local));
  // --no-save: package.json stays on the local version.
  expect(workflow).toContain('npm install --no-save');
});

test('the meter: platforms times parallels', () => {
  const platforms = yml.match(/^ {2}- os: .+$/gm) ?? [];
  const browsers = yml.match(/browserName: .+/g) ?? [];
  const parallels = Number(
    yml.match(/parallelsPerPlatform: (\d+)/)![1]);
  platforms.forEach((os, i) =>
    console.log(`${os.trim()}, ${browsers[i]}`));
  console.log(`sessions at once: ${platforms.length * parallels}`);
  expect(platforms).toHaveLength(2);
  expect(parallels).toBe(1);
});
