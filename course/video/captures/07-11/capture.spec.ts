// 7.11 Picking locators with the tools, the UI mode part: the real UI mode (--ui-port) runs the lesson's tests,
// Pick locator on the Export CSV button and on a company cell, then the Locator playground showing matches live.
// (codegen's Pick Locator and VS Code are native windows, not captured here.)
import { test } from '@playwright/test';
import { Director, Screen, freePort, serve, terminal } from '../lib';

const ID = '07-11';
let ui: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  ui = await serve(`npx playwright test course/lessons/07-11-picking-locators-with-the-tools --ui-port ${await freePort(9325)}`);
});

test.afterAll(() => ui?.stop());

test('7.11 UI mode: pick locator and the playground', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const tv = page.frameLocator('iframe[name="trace-viewer"]');
  const snap = tv.frameLocator('iframe.snapshot-visible');
  const pick = () => tv.getByRole('button', { name: 'Pick locator' }).first();
  const editor = tv.getByRole('tabpanel', { name: 'Locator' }).locator('.CodeMirror').first();

  await d.beat('ui', 14, async () => {
    await page.goto(ui.url);
    await page.getByRole('tree').waitFor();
    await d.pause(2);
    await d.point(page.getByRole('treeitem', { name: /picked\.spec\.ts/ }), 2);
    await d.click(page.getByRole('button', { name: /^Run all/ }), 4);
    await page.getByRole('treeitem', { name: /a picked locator that is good/ }).getByText('a picked locator that is good').click();
    await d.pause(2);
  });

  await d.beat('pick-button', 16, async () => {
    await d.click(pick(), 1.5);
    await d.point(snap.getByRole('button', { name: 'Export CSV' }), 3);
    await d.tap(snap.getByRole('button', { name: 'Export CSV' }), 2);
    await d.point(editor, 4);
  });

  await d.beat('pick-cell', 16, async () => {
    await d.point(pick(), 1.5); // still on after a pick

    const cell = snap.getByRole('row').filter({ hasText: 'Blake Birch' }).getByRole('cell', { name: 'Copperline Works' });
    await d.point(cell, 3);
    await d.tap(cell, 2);
    await d.point(editor, 4);
  });

  await d.beat('playground', 18, async () => {
    await d.click(pick(), 1); // picker off: the box is now ours to type in
    await d.tap(editor, 1);
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type("getByRole('cell', { name: 'Copperline Works' })", { delay: 70 });
    await d.pause(1);
    await d.point(snap.getByRole('row').filter({ hasText: 'Blake Birch' }).getByRole('cell', { name: 'Copperline Works' }), 4);
  });

  await d.beat('filtered', 18, async () => {
    await d.tap(editor, 1);
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type("getByRole('row').filter({ hasText: 'Blake Birch' }).getByRole('cell', { name: 'Copperline Works' })", { delay: 50 });
    await d.pause(1);
    await d.point(snap.getByRole('row').filter({ hasText: 'Blake Birch' }).getByRole('cell', { name: 'Copperline Works' }), 4);
  });
  terminal(ID, 'ui', ui.text());
});

// The codegen part: `npx playwright codegen` on Orderly is a native browser window plus the Inspector, so this test
// records a private X display (Screen) and uses real X input.
test('7.11 codegen: Pick Locator', async ({}, testInfo) => {
  test.setTimeout(6 * 60 * 1000);
  const pause = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
  const scr = await Screen.start(testInfo);
  const d = Director.forScreen(ID, scr);
  try {
    const cg = scr.spawn('npx playwright codegen --viewport-size=900,620 localhost:4100/login');
    await d.beat('codegen-open', 16, async () => {
      const b = await scr.win('Chrome for Testing');
      const i = await scr.win('Playwright Inspector');
      scr.place(b, 0, 0, 900, 720);
      scr.place(i, 900, 0, 380, 720);
      await pause(2);
      await scr.click(450, 361, 0.5);
      await scr.type('admin@orderly.test', 60, 0.5);
      await scr.click(450, 467, 0.5);
      await scr.type('orderly123', 60, 0.5);
      await scr.click(450, 544, 3);
      await scr.click(350, 62, 0.5);
      await scr.type('localhost:4100/customers', 50, 0.3);
      await scr.key('Return', 3);
    });
    await d.beat('codegen-pick-button', 16, async () => {
      await scr.click(414, 103, 1.5); // Pick locator, in the page's toolbar
      await scr.glide(670, 226, 900); // Export CSV
      await pause(2.5);
      await scr.click(670, 226, 3.5);
      scr.shot('cg-export');
    });
    await d.beat('codegen-pick-cell', 18, async () => {
      await scr.glide(450, 560, 600);
      for (let k = 0; k < 4; k++) scr.xdo('click', '5'); // scroll down to Blake Birch's row
      await pause(1.5);
      scr.shot('cg-scrolled');
      await scr.click(414, 103, 1.5); // Pick locator again
      await scr.glide(240, 370, 900); // Copperline Works, in Blake Birch's row
      await pause(2.5);
      await scr.click(240, 370, 3.5);
      scr.shot('cg-pick2');
    });
    cg.stop();
    terminal(ID, 'codegen', cg.text());
  } finally {
    await scr.stop();
  }
});
