// 23.2 Baselines per platform: the platform in every baseline name, the same test in the Playwright Docker image
// whose tag matches the installed package, and the Mac baseline used on Linux (for this run only) failing, with the
// real HTML report's image comparison. Docs: the snapshots warning and the Docker image tags.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '23-02';
const L = 'course/lessons/23-02-baselines-per-platform-why-ci-and-docker-must-match';
const C = `${L}/platform.config.ts`;
const IMAGE = 'mcr.microsoft.com/playwright:v1.66.0-noble';
const LINUX = path.join(REPO, L, 'baselines/sign-in-chromium-linux.png');
// On a Linux host: --network host reaches Orderly on localhost, --user keeps the written files ours.
const NM = fs.realpathSync(path.join(REPO, 'node_modules'));
const EXTRA = NM === path.join(REPO, 'node_modules') ? '' : ` -v ${NM}:${NM}`; // a dev checkout whose node_modules is a link
const DOCKER = `docker run --rm --ipc=host --network host --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/work${EXTRA} -w /work -e ORDERLY_URL=http://localhost:4100 ${IMAGE}`;
let report: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  test.setTimeout(20 * 60 * 1000);
  sh(`docker pull -q ${IMAGE}`); // off camera: the image is large
  terminal(ID, 'host', sh(`npx playwright test -c ${C}`).text, sh(`ls ${L}/baselines`).text);
  terminal(ID, 'docker', sh(`${DOCKER} npx playwright test -c ${C}`).text);
  const linux = fs.readFileSync(LINUX);
  let mac;
  try {
    const cp = sh(`cp ${L}/baselines/sign-in-chromium-darwin.png ${L}/baselines/sign-in-chromium-linux.png`);
    mac = sh(`PLAYWRIGHT_HTML_OPEN=never ${DOCKER} npx playwright test -c ${C} --reporter=list,html`);
    mac = { text: cp.text + '\n$ ' + mac.text };
  } finally {
    fs.writeFileSync(LINUX, linux);
  }
  report = await serve(`npx playwright show-report --port ${await freePort(9323)}`);
  terminal(ID, 'mac', mac.text, report.text());
});

test.afterAll(() => report?.stop());

test('23.2 baselines per platform', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const img = (f: string) => pathToFileURL(path.join(REPO, L, 'baselines', f)).href;

  await d.beat('docs-snapshots', 14, async () => {
    await d.docs('https://playwright.dev/docs/test-snapshots', /^Generating screenshots/, 2);
    await d.scroll(300, 4);
  });
  await d.beat('names', 12, async () => {
    await page.goto(img('sign-in-chromium-linux.png'));
    await d.pause(5);
  });
  await d.beat('docs-docker', 14, async () => {
    await d.docs('https://playwright.dev/docs/docker', /^Image tags/, 5);
  });
  await d.beat('report', 12, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.click(page.getByRole('link', { name: 'the sign-in page looks the same' }).first(), 3);
  });
  await d.beat('diff', 22, async () => {
    // The image comparison under the error: its tabs (1.66 adds Blink).
    for (const name of ['Expected', 'Actual', 'Diff', 'Side by side', 'Blink']) {
      await d.click(page.getByRole('tab', { name, exact: true }).first(), 3);
    }
  });
});
