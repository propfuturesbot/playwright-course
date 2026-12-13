// 23.4 WebP and the --update-snapshots modes: every mode run for real with the lesson's config, the baseline files
// listed after each, and the real WebP baselines opened in the browser. Baselines this capture writes (for this
// machine's platform) are removed afterwards; committed ones for this platform are set aside and restored.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Director, REPO, sh, terminal, withEdit } from '../lib';

const ID = '23-04';
const L = 'course/lessons/23-04-webp-and-the-update-snapshots-modes';
const SNAPS = path.join(REPO, L, 'sign-in.spec.ts-snapshots');
const RUN = `npx playwright test -c ${L}/webp.config.ts`;
const LS = `ls ${L}/sign-in.spec.ts-snapshots`;
const DARK = ["test('the demo accounts', async ({ page }) => {\n", "test('the demo accounts', async ({ page }) => {\n  await page.getByRole('radio', { name: 'Dark theme' }).check();\n"] as const;
// The repo commits Linux baselines for CI. The lecture starts with none for this machine's platform, so the capture
// sets this platform's committed baselines aside for its runs and puts them back afterwards.
const PLATFORM = `-${process.platform}.`;
const aside = new Map<string, Buffer>();
let committed = new Set<string>();
const mine = () => fs.readdirSync(SNAPS).filter((f) => !committed.has(f));
let light = '';
let dark = '';

test.beforeAll(async () => {
  for (const f of fs.readdirSync(SNAPS).filter((f) => f.includes(PLATFORM))) {
    aside.set(f, fs.readFileSync(path.join(SNAPS, f)));
    fs.rmSync(path.join(SNAPS, f));
  }
  committed = new Set(fs.readdirSync(SNAPS));
  if (mine().length) throw new Error('uncommitted baselines already in ' + SNAPS + ': ' + mine().join(', '));
  terminal(ID, 'default', sh(RUN).text, sh(RUN).text, sh(LS).text);
  const signIn = mine().find((f) => f.startsWith('sign-in-'))!;
  const accounts = mine().find((f) => f.startsWith('the-demo-accounts-'))!;
  light = fs.readFileSync(path.join(SNAPS, accounts)).toString('base64');
  terminal(ID, 'missing', sh(`rm ${L}/sign-in.spec.ts-snapshots/${signIn}`).text, sh(`${RUN} --update-snapshots=missing`).text, sh(LS).text);
  const changed = withEdit(`${L}/sign-in.spec.ts`, DARK[0], DARK[1], () => {
    const out = [sh(RUN).text, sh(`${RUN} -u`).text, sh(`${RUN} --update-snapshots=all`).text];
    dark = fs.readFileSync(path.join(SNAPS, accounts)).toString('base64');
    return out;
  });
  terminal(ID, 'changed', ...changed);
  terminal(ID, 'none', sh(`${RUN} --update-snapshots=none`).text, sh(`${RUN} -u`).text);
  fs.writeFileSync(path.join(SNAPS, '.capture-dark.webp'), Buffer.from(dark, 'base64'));
  fs.writeFileSync(path.join(SNAPS, '.capture-light.webp'), Buffer.from(light, 'base64'));
});

test.afterAll(() => {
  for (const f of fs.readdirSync(SNAPS)) if (!committed.has(f)) fs.rmSync(path.join(SNAPS, f));
  for (const [f, bytes] of aside) fs.writeFileSync(path.join(SNAPS, f), bytes);
});

test('23.4 update modes', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const img = (f: string) => pathToFileURL(path.join(SNAPS, f)).href;

  await d.beat('docs', 16, async () => {
    await d.docs('https://playwright.dev/docs/test-snapshots', /^Updating screenshots/, 4);
  });
  await d.beat('light', 10, async () => {
    // The baseline the first run wrote: the demo accounts, light theme (WebP).
    await page.goto(img('.capture-light.webp'));
    await d.pause(3);
  });
  await d.beat('docs-missing', 12, async () => {
    await d.docs('https://playwright.dev/docs/test-snapshots', /^Updating screenshots/, 1);
    await d.pointText(page.locator('article'), '--update-snapshots', 4);
  });
  await d.beat('dark', 14, async () => {
    // After the intended change and -u: the re-generated baseline.
    await page.goto(img('.capture-dark.webp'));
    await d.pause(3);
  });
  await d.beat('light-again', 12, async () => {
    await page.goto(img('.capture-light.webp'));
    await d.pause(3);
  });
});
