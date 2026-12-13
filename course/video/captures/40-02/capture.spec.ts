// 40.2 Several reporters: the configured pair (failures + html), --reporter replacing it, --add-reporter keeping it,
// and onlyFailures; the full and the failures-only reports, both real.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '40-02';
const D = 'course/lessons/40-02-several-reporters-at-once-add-reporter-and-onlyfailures';
const DOCS = 'https://playwright.dev/docs/test-reporters';
let full: Awaited<ReturnType<typeof serve>>;
let only: Awaited<ReturnType<typeof serve>>;
const clean = () => {
  for (const p of [`${D}/playwright-report`, `${D}/failures-report`, 'results.json']) fs.rmSync(path.join(REPO, p), { recursive: true, force: true });
};

test.beforeAll(async () => {
  clean();
  terminal(ID, 'configured', sh(`REPORTER_DEMO=1 npx playwright test -c ${D}/reporters.config.ts`).text, sh(`ls ${D}`).text);
  fs.rmSync(path.join(REPO, D, 'playwright-report'), { recursive: true, force: true });
  terminal(ID, 'dot', sh(`REPORTER_DEMO=1 npx playwright test -c ${D}/reporters.config.ts --reporter=dot`).text, sh(`ls ${D}`).text);
  terminal(
    ID,
    'add',
    sh(`REPORTER_DEMO=1 PLAYWRIGHT_JSON_OUTPUT_FILE=results.json npx playwright test -c ${D}/reporters.config.ts --add-reporter=json`).text,
    sh(`ls ${D}`).text,
    sh('ls -l results.json').text,
    '__FULL__',
  );
  full = await serve(`npx playwright show-report ${D}/playwright-report --port ${await freePort(9323)}`);
  const addFile = path.join(REPO, 'course/video/lectures', ID, 'run', 'add-terminal.txt');
  fs.writeFileSync(addFile, fs.readFileSync(addFile, 'utf8').replace('__FULL__', full.text()));
  const run = sh(`REPORTER_DEMO=1 npx playwright test -c ${D}/only-failures.config.ts`);
  only = await serve(`npx playwright show-report ${D}/failures-report --port ${await freePort(9324)}`);
  terminal(ID, 'only', run.text, sh(`du -sh ${D}/playwright-report ${D}/failures-report`).text, only.text());
});

test.afterAll(() => {
  full?.stop();
  only?.stop();
  clean();
});

test('40.2 reporters together, replaced, added, failures only', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs-multiple', 14, async () => {
    await d.docs(DOCS, /^Multiple reporters/, 4);
  });
  await d.beat('docs-replace', 12, async () => {
    await d.docs('https://playwright.dev/docs/test-cli', /^Run Tests/, 2);
    await d.pointText(page.locator('article'), '--reporter', 3);
  });
  await d.beat('full-report', 14, async () => {
    await page.goto(full.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^All/ }), 2);
    await d.point(page.getByRole('link', { name: /^Passed/ }), 2);
  });
  await d.beat('docs-only', 12, async () => {
    await d.docs(DOCS, /^Report only failures/, 4);
  });
  await d.beat('only-report', 14, async () => {
    await page.goto(only.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^All/ }), 2);
    await d.point(page.getByRole('link', { name: /^Failed/ }), 1.5);
    await d.point(page.getByRole('link', { name: /^Flaky/ }), 2);
  });
});
