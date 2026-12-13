// Helpers for the Allure captures (41.2-41.6): the Allure docs pages and the report server. Everything else is lib.ts.
import type { Page } from '@playwright/test';
import { Director, freePort, serve } from './lib';

/** `npx allure open` on a generated report folder; it prints the URL it serves. */
export async function openReport(reportDir: string, preferred: number) {
  return serve(`npx allure open --port ${await freePort(preferred)} ${reportDir}`);
}

/** allurereport.org: reject the optional cookies, then bring one heading to the top and point at it. */
export async function allureDocs(page: Page, d: Director, url: string, heading: RegExp, rest = 3) {
  if (page.url().split('#')[0] !== url) {
    await page.goto(url);
    await page.waitForLoadState('networkidle').catch(() => {});
    const reject = page.getByRole('button', { name: 'Reject All' });
    if (await reject.isVisible().catch(() => false)) await reject.click();
  }
  const h = page.getByRole('heading', { name: heading }).first();
  await h.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
  await d.pause(1.2);
  await d.point(h, rest);
}
