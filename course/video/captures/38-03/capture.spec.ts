// 38.3 --last-failed and --only-changed: a real red run (the lesson's three planted breaks, for this run only), the
// last-run file, the fix proven with --last-failed, and --only-changed on an uncommitted edit. The docs' CLI options
// in the browser. (The pull-request checks page on GitHub is not shown.)
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, sh, terminal, withEdit } from '../lib';

const ID = '38-03';
const L = 'course/lessons/38-03-run-less-learn-sooner-last-failed-and-only-changed';
const RUN = `npx playwright test -c ${L}/last-failed.config.ts`;

test.beforeAll(async () => {
  const red = withEdit(`${L}/orders.spec.ts`, "name: 'Orders', level: 1", "name: 'Order list', level: 1", () =>
    withEdit(`${L}/orders.spec.ts`, 'name: /ORD-1040/', 'name: /ORD-1400/', () =>
      withEdit(`${L}/orders.spec.ts`, 'toHaveURL(/\\/orders\\/new$/)', 'toHaveURL(/\\/orders\\/create$/)', () => sh(RUN)),
    ),
  );
  const last = [path.join(L, 'test-results/.last-run.json'), 'test-results/.last-run.json'].find((p) => fs.existsSync(path.join(REPO, p)));
  if (!last) throw new Error('no .last-run.json');
  terminal(ID, 'red', red.text, sh(`cat ${last}`).text);
  terminal(ID, 'last-failed', sh(`${RUN} --last-failed`).text, sh(`${RUN} --last-failed`).text);
  const changed = withEdit(`${L}/customers.spec.ts`, "test('the customers page opens'", "// edited, not committed\ntest('the customers page opens'", () => [
    sh(`git status --short ${L}`).text,
    sh(`${RUN} --only-changed`).text,
  ]);
  terminal(ID, 'only-changed', ...changed);
});

test('38.3 run less', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const cli = 'https://playwright.dev/docs/test-cli';

  await d.beat('docs-cli', 14, async () => {
    await d.docs(cli, /^Run Tests/, 3);
  });
  await d.beat('last-failed', 14, async () => {
    await d.pointText(page.locator('article'), '--last-failed', 4);
  });
  await d.beat('only-changed', 14, async () => {
    await d.pointText(page.locator('article'), '--only-changed', 4);
  });
});
