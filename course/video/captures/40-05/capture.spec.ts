// 40.5 The Slack message from onEnd. No Slack workspace exists for the course, so the local runs post to a stand-in
// that answers like Slack's incoming webhook (slack-stand-in.mjs): main posts once, another branch sends nothing,
// nothing listening logs the error and leaves the result alone. Then the real GitHub Actions run of the nightly
// workflow (no SLACK_WEBHOOK_URL secret yet, so nothing is sent), and the ready-made package's repository on GitHub
// (npmjs.com puts a Cloudflare bot check in front of the recording workers, so the package page is GitHub's).
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, runDir, serve, sh, terminal } from '../lib';

const ID = '40-05';
const L = 'course/lessons/40-05-a-slack-notification-from-the-custom-reporter';
const C = `${L}/slack.config.ts`;
const RUN = 'https://github.com/propfuturesbot/playwright-course/actions/runs/49127436852/job/151122410698';
const SLACK = 'https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks';
const NPM = 'https://github.com/ryanrosello-og/playwright-slack-report';
let standIn: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  const log = path.relative(REPO, path.join(runDir(ID), 'slack-stand-in.log'));
  standIn = await serve(`node course/video/captures/40-05/slack-stand-in.mjs ${log} 4798`, /(http:\/\/127\.0\.0\.1:\d+)/);
  const hook = `${standIn.url}/services/stand-in`;
  const main = sh(
    `REPORTER_DEMO=1 SLACK_WEBHOOK_URL=${hook} GITHUB_REF_NAME=main GITHUB_SERVER_URL=https://github.com ` +
      `GITHUB_REPOSITORY=orderly/orderly-tests GITHUB_RUN_ID=123456 npx playwright test -c ${C}`,
  );
  if (!/Slack: 200/.test(main.text)) throw new Error('main did not post:\n' + main.text);
  terminal(ID, 'main', main.text, sh(`cat ${log}`).text);
  const before = fs.readFileSync(path.join(REPO, log), 'utf8');
  const feature = sh(`REPORTER_DEMO=1 SLACK_WEBHOOK_URL=${hook} GITHUB_REF_NAME=feature npx playwright test -c ${C}`);
  if (fs.readFileSync(path.join(REPO, log), 'utf8') !== before) throw new Error('feature branch posted');
  terminal(ID, 'feature', feature.text);
  const down = sh(`REPORTER_DEMO=1 SLACK_WEBHOOK_URL=http://127.0.0.1:4797/none GITHUB_REF_NAME=main npx playwright test -c ${C}`);
  terminal(ID, 'down', down.text);
  const ci = (f: string) => fs.readFileSync(path.join(REPO, L, f), 'utf8');
  terminal(ID, 'ci', ci('ci-run.txt'), ci('ci-log.txt'));
});

test.afterAll(() => standIn?.stop());

test('40.5 one Slack message from onEnd', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const heading = async (name: RegExp, rest = 3) => {
    const h = page.getByRole('heading', { name }).first();
    await h.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    await d.pause(1.2);
    await d.point(h, rest);
  };

  await d.beat('main', 16, async () => {
    await page.goto(SLACK);
    await page.waitForLoadState('networkidle').catch(() => {});
    await heading(/^Sending messages using incoming webhooks/, 2.5);
    await heading(/^4\. Use your incoming webhook URL/, 4);
  });
  await d.beat('feature', 10, async () => {
    await d.scroll(300, 3);
  });
  await d.beat('down', 12, async () => {
    await heading(/^Handling errors/, 4);
  });
  await d.beat('ci', 16, async () => {
    await page.goto(RUN);
    await d.pause(2);
    await d.point(page.getByText('Run Playwright tests').first(), 3);
    await d.point(page.getByRole('link', { name: 'Workflow file' }), 2.5);
  });
  await d.beat('npm', 12, async () => {
    await page.goto(NPM);
    await page.waitForLoadState('domcontentloaded');
    await d.pause(2);
    await d.point(page.getByRole('heading', { name: 'playwright-slack-report' }).first(), 3);
    await d.scroll(400, 3);
  });
});
