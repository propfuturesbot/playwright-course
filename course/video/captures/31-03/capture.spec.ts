// 31.3 Anatomy of a trace: the real trace viewer (show-trace) on the lesson's own trace, panel by panel.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '31-03';
let viewer: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  const run = sh('npx playwright test course/lessons/31-03-anatomy-of-a-trace --project=chromium');
  if (run.code !== 0) throw new Error('the lesson run failed:\n' + run.text);
  const dir = fs.readdirSync(path.join(REPO, 'test-results')).find((d) => d.includes('31-03-anato'));
  if (!dir) throw new Error('no test-results folder for 31.3');
  const zip = `test-results/${dir}/trace.zip`;
  viewer = await serve(`npx playwright show-trace --port ${await freePort(9322)} ${zip}`);
  terminal(ID, 'trace', run.text, viewer.text());
});

test.afterAll(() => viewer?.stop());

test('31.3 the trace viewer, panel by panel', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const tab = (name: string | RegExp) => page.getByRole('tab', { name, exact: true });
  const action = (name: string | RegExp) => page.getByRole('treeitem', { name }).first();

  await d.beat('blank', 10, async () => {
    await page.goto('about:blank');
  });

  await d.beat('overview', 12, async () => {
    await page.goto(viewer.url);
    await page.getByRole('tree').waitFor();
    await d.pause(2);
    await d.point(page.getByText('place an order after a failed save').first(), 2);
    await d.point(page.getByRole('slider', { name: 'Playback position' }), 1, { x: 300, y: 4 });
    await d.point(page.getByRole('slider', { name: 'Playback position' }), 2, { x: 1100, y: 4 });
  });

  await d.beat('actions', 12, async () => {
    await d.point(page.getByRole('tree'), 1.5, { x: 60, y: 20 });
    await d.click(action(/^Navigate/), 2);
    await d.click(action(/^first try: the API answers 500/), 1.5);
    await page.keyboard.press('ArrowRight'); // expand the step
    await d.pause(1.5);
  });

  await d.beat('snapshots', 14, async () => {
    await d.click(action(/^Click .*dialog/), 2);
    await d.click(tab('Before'), 2.5);
    await d.click(tab('Action'), 2.5);
    await d.click(tab('After'), 2.5);
  });

  await d.beat('call-log-source', 14, async () => {
    await d.click(tab('Call'), 3);
    await d.click(tab('Log'), 3);
    await d.click(tab('Source'), 3.5);
  });

  await d.beat('errors-console', 11, async () => {
    await d.click(tab('Errors'), 2.5);
    await d.click(tab(/^Console/), 2);
    await d.point(page.getByText('Failed to load resource').first(), 2.5);
  });

  await d.beat('network', 14, async () => {
    await d.click(tab(/^Network/), 2);
    const list = page.getByRole('listbox', { name: 'Network requests' });
    await d.point(list.getByRole('option', { name: /orders POST 500/ }), 2.5);
    await d.point(list.getByRole('option', { name: /orders POST 201/ }), 2.5);
    await d.click(list.getByRole('option', { name: /orders POST 500/ }), 3);
  });

  await d.beat('double-click', 14, async () => {
    await d.click(action(/^first try: the API answers 500/), 2, { double: true });
    await d.click(tab(/^Network/), 3);
    await d.click(tab(/^Console/), 3);
  });

  await d.beat('attachments-metadata', 12, async () => {
    await d.click(tab('Attachments'), 2.5);
    await d.click(tab('Metadata'), 4);
  });
});
