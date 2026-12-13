// 6.4 Running tests from the command line: each way of choosing what runs, as real terminals, beside the docs'
// running-tests page in a real browser window; and the --headed run, whose browser windows open on the same screen
// (a native-screen recording: Screen).
import { test } from '@playwright/test';
import { Director, Screen, sh, terminal } from '../lib';

const ID = '06-04';
const L = 'course/lessons/06-04-running-tests-from-the-command-line';
const F = `${L}/sign-in-page.spec.ts`;
const DOCS = 'https://playwright.dev/docs/running-tests';

test('6.4 choosing what runs', async ({}, testInfo) => {
  test.setTimeout(8 * 60 * 1000);
  terminal(ID, 'folder', sh(`npx playwright test ${L}`).text);
  terminal(ID, 'file', sh(`npx playwright test ${F}`).text);
  terminal(ID, 'line', sh(`npx playwright test ${F}:11`).text);
  terminal(ID, 'title', sh(`npx playwright test ${L} -g "wrong password"`).text);
  terminal(ID, 'project', sh(`npx playwright test ${F} --project=chromium`).text, sh(`npx playwright test ${F} --project="*" --list`).text);

  const scr = await Screen.start(testInfo);
  try {
    const { page } = await scr.browser();
    const d = new Director(page, ID, scr.t0);
    await d.install();
    await d.beat('docs', 14, async () => {
      await d.docs(DOCS, /^Command line/, 4);
    });
    await d.beat('file', 12, async () => {
      await d.docs(DOCS, /^Run specific tests/, 4);
    });
    await d.beat('line', 10, async () => {
      await d.scroll(200, 3);
    });
    await d.beat('title', 10, async () => {
      await d.scroll(200, 3);
    });
    await d.beat('headed-docs', 8, async () => {
      await d.docs(DOCS, /^Run tests in headed mode/, 3);
    });
    let headed = '';
    await d.beat('headed', 14, async () => {
      // The real --headed run on this screen: its browser windows open over the docs.
      const run = scr.spawn(`npx playwright test ${F} --headed`);
      await new Promise<void>((r) => run.proc.once('exit', () => r()));
      headed = run.text();
      await new Promise((r) => setTimeout(r, 2000));
    });
    terminal(ID, 'headed', headed);
    await d.beat('projects', 12, async () => {
      await d.docs(DOCS, /^Run tests on different browsers/, 4);
    });
  } finally {
    await scr.stop();
  }
});
