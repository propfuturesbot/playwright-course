// 3.2 npm init playwright@latest: a real terminal window (xfce4-terminal) on a private 1280x720 X display, in a new
// empty folder; the prompts answered with real keystrokes; then --version, the files, npx playwright test, and the
// HTML report in a real browser window. Only create-playwright's download is done beforehand (so npm does not stop
// to ask "Ok to proceed?"), off camera.
import { test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { Director, Screen, sh, terminal } from '../lib';

const ID = '03-02';
const DIR = '/tmp/my-playwright-project';
const pause = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
const running = (pat: string) => spawnSync('pgrep', ['-f', pat]).status === 0;
async function until(check: () => boolean, maxS: number) {
  const end = Date.now() + maxS * 1000;
  while (!check() && Date.now() < end) await pause(1);
}

test('3.2 npm init playwright', async ({}, testInfo) => {
  test.setTimeout(15 * 60 * 1000);
  fs.rmSync(DIR, { recursive: true, force: true });
  fs.mkdirSync(DIR);
  sh('npx --yes create-playwright@latest --help');
  const scr = await Screen.start(testInfo);
  const d = Director.forScreen(ID, scr);
  try {
    scr.spawn(`xfce4-terminal --disable-server --working-directory=${DIR} --hide-menubar --hide-scrollbar -x env PS1='\\W $ ' bash --norc`);
    const t = await scr.win('Terminal');
    scr.place(t, 0, 0, 1280, 720);
    await pause(2);

    await d.beat('init', 20, async () => {
      await scr.type('npm init playwright@latest', 90, 0.5);
      await scr.key('Return', 6);
      scr.shot('prompt1');
      await scr.key('Return', 3); // TypeScript (the default)
      await scr.key('Return', 3); // tests (the default)
      await scr.type('y', 200, 0.5); // a GitHub Actions workflow: yes
      await scr.key('Return', 3);
      await scr.key('Return', 3); // install the browsers: yes (default)
      scr.shot('prompt4');
    });
    await d.beat('installing', 10, async () => {
      // (No fifth question here: 1.66 asked only these four on the worker, 2026-12-13.)
      await new Promise((r) => setTimeout(r, 2000));
      scr.shot('installing');
    });
    await until(() => fs.existsSync(`${DIR}/tests/example.spec.ts`) && !running('create-playwright'), 600);
    await d.beat('done', 14, async () => {
      await pause(2);
      scr.shot('done');
    });
    await d.beat('version', 10, async () => {
      await scr.key('ctrl+l', 0.5);
      await scr.type('npx playwright --version', 80, 0.3);
      await scr.key('Return', 4);
    });
    await d.beat('files', 14, async () => {
      await scr.type('ls -A && find tests .github -type f', 60, 0.3);
      await scr.key('Return', 6);
      scr.shot('files');
    });
    await d.beat('test', 16, async () => {
      await scr.key('ctrl+l', 0.5);
      await scr.type('npx playwright test', 80, 0.3);
      await scr.key('Return', 2);
      await until(() => fs.existsSync(`${DIR}/playwright-report/index.html`) && !running(`${DIR}/node_modules/.bin/playwright test`), 300);
      await pause(3);
      scr.shot('tested');
    });
    await d.beat('report', 16, async () => {
      await scr.type('npx playwright show-report', 80, 0.3);
      await scr.key('Return', 4);
      const { page } = await scr.browser();
      const r = new Director(page, ID, scr.t0);
      await r.install();
      await page.goto('http://localhost:9323');
      await pause(3);
      await r.point(page.getByRole('link', { name: /^Passed/ }), 2);
      await r.point(page.getByText('example.spec.ts').first(), 3);
    });
    // The terminal pane of the walk lists the commands typed; the recording shows their real output.
    terminal(ID, 'session', 'npm init playwright@latest\n', 'npx playwright --version\n', 'ls -A && find tests .github -type f\n', 'npx playwright test\n', 'npx playwright show-report\n');
  } finally {
    await scr.stop();
    fs.rmSync(DIR, { recursive: true, force: true });
  }
});
