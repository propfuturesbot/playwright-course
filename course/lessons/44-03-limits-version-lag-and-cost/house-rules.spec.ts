import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// The folder saucectl uploaded in 44.1's real run.
const sauce = path.join(__dirname, '..',
  '44-01-the-saucectl-model-your-tests-run-inside-sauce');
const read = (file: string) =>
  fs.readFileSync(path.join(sauce, file), 'utf8');

const minor = (version: string) => Number(version.split('.')[1]);

test('Sauce runs a pinned, older Playwright', () => {
  const pkg = require.resolve('@playwright/test/package.json');
  const local = JSON.parse(fs.readFileSync(pkg, 'utf8')).version;
  const pinned = read('.sauce/config.yml')
    .match(/^ {2}version: ([\d.]+)/m)![1];
  console.log(`local: ${local}, Sauce: ${pinned}`);
  console.log(`lag: ${minor(local) - minor(pinned)} minor`);
  expect(minor(pinned)).toBeLessThan(minor(local));
});

test('the uploaded config keeps the house rules', () => {
  // The code only: its comments name the rules too.
  const config = read('sauce.config.ts').replace(/\/\/.*$/gm, '');
  // Documented: no launchOptions in projects; the HTML
  // reporter does not work as expected. No webServer either.
  for (const banned of ['launchOptions', "'html'", 'webServer']) {
    const found = config.includes(banned);
    console.log(`${banned}: ${found ? 'FOUND' : 'absent'}`);
    expect(config).not.toContain(banned);
  }
  // The trial allows 3 machines at once.
  const at = Number(
    read('.sauce/config.yml').match(/concurrency: (\d+)/)![1]);
  console.log(`concurrency: ${at} of 3`);
  expect(at).toBeLessThanOrEqual(3);
});

test('titles are plain ASCII', () => {
  const specs = fs.readdirSync(sauce)
    .filter((f) => f.endsWith('.spec.ts'));
  for (const spec of specs) {
    const titles = [...read(spec).matchAll(/test\('([^']+)'/g)];
    for (const [, title] of titles) {
      console.log(`${spec}: ${title}`);
      // Sauce rejects non-ASCII characters and emoji.
      expect(title).toMatch(/^[\x20-\x7E]+$/);
    }
  }
});
