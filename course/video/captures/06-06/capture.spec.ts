// 6.6 UI mode and codegen, first look: native windows, recorded from a private 1280x720 X display (Screen).
// UI mode (npx playwright test --ui) runs the lesson's TodoMVC tests and re-runs one on save in watch mode; codegen
// records two to-dos and an 'assert visibility' on TodoMVC; codegen's Pick locator on Orderly's customers page.
// Every input is real X input (xdotool), as a person would click and type.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, Screen, terminal } from '../lib';

const ID = '06-06';
const L = 'course/lessons/06-06-ui-mode-and-codegen-first-look';
const SPEC = path.join(REPO, L, 'todo-list.spec.ts');
const pause = (s: number) => new Promise((r) => setTimeout(r, s * 1000));

test('6.6 UI mode and codegen', async ({}, testInfo) => {
  test.setTimeout(8 * 60 * 1000);
  const scr = await Screen.start(testInfo);
  const d = Director.forScreen(ID, scr);
  const original = fs.readFileSync(SPEC, 'utf8');
  try {
    // --- UI mode -------------------------------------------------------------------------------------------
    const ui = scr.spawn(`npx playwright test ${L} --project=external --ui`);
    await d.beat('ui-open', 12, async () => {
      scr.place(await scr.win('Playwright Test'), 0, 0, 1280, 720);
      await pause(3);
      scr.shot('ui-open');
      await scr.click(29, 154, 1.5); // expand "to-do list"
      await scr.glide(136, 98);
    });
    await d.beat('ui-run', 14, async () => {
      await scr.click(136, 98, 6); // Run all
      scr.shot('ui-ran');
      await scr.click(120, 182, 3); // the first test
    });
    await d.beat('ui-actions', 16, async () => {
      scr.shot('ui-test');
      await scr.click(370, 180, 2.5); // an action in the list
      await scr.click(370, 240, 2.5);
      await scr.click(611, 98, 2.5); // Before
      await scr.click(660, 98, 2.5); // After
    });
    await d.beat('ui-watch', 18, async () => {
      await scr.click(185, 98, 2); // Watch all
      // Save the spec (a comment added, put back afterwards): watch mode re-runs it.
      fs.writeFileSync(SPEC, original.replace("test.describe('to-do list'", "// saved again\ntest.describe('to-do list'"));
      await pause(6);
      scr.shot('ui-watch');
    });
    fs.writeFileSync(SPEC, original);
    ui.stop();
    await pause(1);

    // --- codegen on TodoMVC --------------------------------------------------------------------------------
    const cg = scr.spawn('npx playwright codegen --viewport-size=640,620 demo.playwright.dev/todomvc');
    await d.beat('codegen-open', 10, async () => {
      const b = await scr.win('Chrome for Testing');
      const i = await scr.win('Playwright Inspector');
      scr.place(b, 0, 0, 640, 720);
      scr.place(i, 640, 0, 640, 720);
      await pause(3);
      scr.shot('cg-open');
    });
    await d.beat('codegen-record', 16, async () => {
      await scr.click(320, 295, 1);
      await scr.type('Buy milk', 120, 0.5);
      await scr.key('Return', 1.5);
      await scr.type('Walk the dog', 120, 0.5);
      await scr.key('Return', 2);
      scr.shot('cg-typed');
    });
    await d.beat('codegen-assert', 14, async () => {
      await scr.click(316, 103, 1.5); // Assert visibility
      await scr.click(200, 360, 3); // "Buy milk"
      scr.shot('cg-assert');
    });
    cg.stop();
    await pause(1);

    // --- codegen's Pick locator on Orderly -----------------------------------------------------------------
    const og = scr.spawn('npx playwright codegen --viewport-size=640,620 localhost:4100/login');
    await d.beat('pick-open', 12, async () => {
      const b = await scr.win('Chrome for Testing');
      const i = await scr.win('Playwright Inspector');
      scr.place(b, 0, 0, 640, 720);
      scr.place(i, 640, 0, 640, 720);
      await pause(2);
      await scr.click(312, 361, 0.5);
      await scr.type('admin@orderly.test', 60, 0.5);
      await scr.click(312, 467, 0.5);
      await scr.type('orderly123', 60, 0.5);
      await scr.click(312, 544, 3);
      await scr.click(350, 62, 0.5);
      await scr.type('localhost:4100/customers', 50, 0.3);
      await scr.key('Return', 3);
      scr.shot('pick-customers');
    });
    await d.beat('pick', 16, async () => {
      await scr.click(284, 103, 1.5); // Pick locator
      await scr.glide(410, 270, 900); // hover Export CSV: the page shows its locator
      await pause(2.5);
      await scr.click(410, 270, 3.5); // pick it: the Inspector shows it
      scr.shot('pick-on');
    });
    og.stop();
    terminal(ID, 'ui', ui.text());
    terminal(ID, 'codegen', cg.text(), og.text());
  } finally {
    fs.writeFileSync(SPEC, original);
    await scr.stop();
  }
});
