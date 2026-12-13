import { test, expect, chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// The real folders of 43.2 (BrowserStack) and 44.1 (Sauce).
const lessons = path.join(__dirname, '..');
const bs = path.join(lessons,
  '43-02-the-sdk-and-browserstack-yml-first-run-and-the-dashboard');
const sauce = path.join(lessons,
  '44-01-the-saucectl-model-your-tests-run-inside-sauce');
const workflow = path.join(lessons, '../../.github/workflows',
  'lesson-43-2-browserstack.yml');
const read = (...parts: string[]) =>
  fs.readFileSync(path.join(...parts), 'utf8');
const code = (text: string) => text.replace(/^\/\/.*\n/gm, '');

test('both vendors ran the same test', () => {
  const onBrowserStack = code(read(bs, 'todo.spec.ts'));
  const onSauce = code(read(sauce, 'todo.spec.ts'));
  const title = onSauce.match(/test\('([^']+)'/)![1];
  console.log(`same test on both: ${title}`);
  expect(onSauce).toBe(onBrowserStack);
});

test('each vendor pins its own Playwright', () => {
  const pkg = require.resolve('@playwright/test/package.json');
  const local = JSON.parse(fs.readFileSync(pkg, 'utf8')).version;
  const onBs = read(workflow)
    .match(/@playwright\/test@([\d.]+)/)![1];
  const onSauce = read(sauce, '.sauce/config.yml')
    .match(/^ {2}version: ([\d.]+)/m)![1];
  console.log(`local:        ${local}`);
  console.log(`BrowserStack: ${onBs} (workflow pin)`);
  console.log(`Sauce:        ${onSauce} (.sauce/config.yml)`);
  expect(onBs).not.toBe(local);
  expect(onSauce).not.toBe(local);
});

test('self-hosted: run-server is our own version', async () => {
  // Our own browser server, as in the Playwright Docker image.
  const server = spawn('npx', ['playwright', 'run-server',
    '--port', '9411'], { stdio: 'pipe' });
  try {
    const ws = await new Promise<string>((resolve) => {
      server.stdout.on('data', (data: Buffer) => {
        const url = String(data).match(/ws:\/\/\S+/);
        if (url) resolve(url[0]);
      });
    });
    console.log(`server: ${ws}`);
    const browser = await chromium.connect(ws);
    const page = await browser.newPage();
    await page.goto('http://localhost:4100/login');
    await expect(page.getByRole('heading', { level: 1 }))
      .toBeVisible();
    // The same browser build our own Playwright launches.
    const own = await chromium.launch();
    console.log(`remote Chromium ${browser.version()}`);
    console.log(`local Chromium  ${own.version()}`);
    expect(browser.version()).toBe(own.version());
    await own.close();
    await browser.close();
  } finally {
    server.kill();
  }
});
