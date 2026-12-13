// 30.7 Follow the request: the real DEBUG=pw:api log of one click in the terminal, then the same call log for that
// click in the real trace viewer (Log tab).
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '30-07';
const LESSON = 'course/lessons/30-07-follow-the-request-one-ui-action-from-a-captured-log';
let viewer: Awaited<ReturnType<typeof serve>>;

// The session cookie's value is the only thing hidden, as in the committed pw-api.log.
const redact = (t: string) =>
  t
    .replace(/(orderly_session=)[^;\s'"]+/g, '$1<redacted>')
    .replace(/("?value"?\s*[:=]\s*['"])[^'"]{12,}(['"])/g, '$1<redacted>$2');

test.beforeAll(async () => {
  const api = sh(`DEBUG=pw:api npx playwright test ${LESSON} --project=chromium --reporter=list`);
  if (api.code !== 0) throw new Error('the logged run failed:\n' + api.text);
  terminal(ID, 'api', redact(api.text));
  const traced = sh(`npx playwright test ${LESSON} --project=chromium --trace on`);
  if (traced.code !== 0) throw new Error('the traced run failed:\n' + traced.text);
  const dir = fs.readdirSync(path.join(REPO, 'test-results')).find((d) => d.includes('30-07-follo'));
  if (!dir) throw new Error('no test-results folder for 30.7');
  viewer = await serve(`npx playwright show-trace --port ${await freePort(9322)} test-results/${dir}/trace.zip`);
  terminal(ID, 'trace', traced.text, viewer.text());
});

test.afterAll(() => viewer?.stop());

test('30.7 the call log of one click, in the trace viewer', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const tab = (name: string) => page.getByRole('tab', { name, exact: true });

  await d.beat('blank', 14, async () => {
    await page.goto('about:blank');
  });

  await d.beat('viewer', 8, async () => {
    await page.goto(viewer.url);
    await page.getByRole('tree').waitFor();
    await d.pause(1.5);
    await d.point(page.getByRole('tree'), 2, { x: 60, y: 20 });
  });

  await d.beat('click', 10, async () => {
    await d.click(page.getByRole('treeitem', { name: /^Click .*Save/ }), 2.5);
    await d.point(page.getByRole('tab', { name: 'After', exact: true }), 1);
  });

  await d.beat('log', 20, async () => {
    await d.click(tab('Log'), 2.5);
    const panel = page.getByRole('tabpanel', { name: 'Log' });
    await d.point(panel.getByText(/waiting for getByRole/).first(), 2.5);
    await d.point(panel.getByText(/locator resolved to/).first(), 2.5);
    await d.point(panel.getByText(/visible, enabled and stable/).first(), 2.5);
    await d.point(panel.getByText(/performing click action/).first(), 2);
    await d.scroll(300, 3); // the rest of the click's log: done, navigations, finished
  });

  await d.beat('call', 8, async () => {
    await d.click(tab('Call'), 3);
  });
});
