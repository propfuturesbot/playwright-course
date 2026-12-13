// 12.3 The Inspector and page.pause(): the real --debug run (headed browser + Playwright Inspector, both native
// windows) on a private 1280x720 X display: step over each action, the actionability log, a locator edited live,
// then a page.pause() (added for this run only) reached with Resume. Real X input through xdotool.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, Screen, terminal } from '../lib';

const ID = '12-03';
const F = 'course/lessons/12-03-the-inspector-and-page-pause/order-form.spec.ts';
const INCREASE = "  await page.getByRole('button', { name: 'Increase' }).click();\n";
const pause = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
// Inspector toolbar and tabs (window placed at x=640, 640x720)
const RESUME = [886, 15];
const STEP = [934, 15];
const LOCATOR_TAB = [670, 536];
const LOG_TAB = [718, 536];

test('12.3 the Inspector', async ({}, testInfo) => {
  test.setTimeout(8 * 60 * 1000);
  const scr = await Screen.start(testInfo);
  const d = Director.forScreen(ID, scr);
  const abs = path.join(REPO, F);
  const original = fs.readFileSync(abs, 'utf8');
  const arrange = async () => {
    const b = await scr.win('Chrome for Testing');
    const i = await scr.win('Playwright Inspector');
    // The test's viewport stays 1280x720; the window shows its left half, where the order form is.
    scr.place(b, 0, 0, 640, 720);
    scr.place(i, 640, 0, 640, 720);
  };
  try {
    const dbg = scr.spawn(`npx playwright test ${F}:4 --project=chromium --debug`);
    await d.beat('open', 12, async () => {
      await arrange();
      await pause(3);
      scr.shot('open');
    });
    await d.beat('step', 22, async () => {
      for (let i = 0; i < 5; i++) await scr.click(STEP[0], STEP[1], 3);
      scr.shot('stepped');
    });
    await d.beat('log', 14, async () => {
      await scr.click(LOG_TAB[0], LOG_TAB[1], 2);
      await scr.click(700, 688, 1.5); // open the log of the click on "Increase"
      for (let k = 0; k < 4; k++) scr.xdo('click', '5'); // scroll the log to its lines
      await pause(4);
      scr.shot('log');
    });
    await d.beat('locator', 18, async () => {
      await scr.click(LOCATOR_TAB[0], LOCATOR_TAB[1], 1.5);
      await scr.click(960, 575, 0.5);
      await scr.key('ctrl+a', 0.3);
      await scr.type("getByRole('button', { name: 'Decrease' })", 70, 3);
      scr.shot('locator');
    });
    dbg.stop();
    await pause(1);

    fs.writeFileSync(abs, original.replace(INCREASE, '  await page.pause();\n' + INCREASE));
    const run2 = scr.spawn(`npx playwright test ${F} --debug`);
    await d.beat('pause', 18, async () => {
      await arrange();
      await pause(2);
      await scr.click(RESUME[0], RESUME[1], 6);
      scr.shot('paused');
    });
    run2.stop();
    terminal(ID, 'debug', dbg.text());
    terminal(ID, 'pause', run2.text());
  } finally {
    fs.writeFileSync(abs, original);
    await scr.stop();
  }
});
