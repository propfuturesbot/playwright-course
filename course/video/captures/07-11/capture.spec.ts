// 7.11 Picking locators with the tools, the UI mode part: the real UI mode (--ui-port) runs the lesson's tests,
// Pick locator on the Export CSV button and on a company cell, then the Locator playground showing matches live.
// (codegen's Pick Locator and VS Code are native windows, not captured here.)
import { test } from '@playwright/test';
import { Director, freePort, serve, terminal } from '../lib';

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
