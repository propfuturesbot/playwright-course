// A nightly job, not a test: sign in, take a picture, close.
// Run with: node dashboard-picture.mjs (Orderly on port 4100)
import { chromium } from 'playwright';

const orderly = 'http://localhost:4100';

const browser = await chromium.launch({
  headless: process.env.HEADED !== '1',
  slowMo: 100,
});
const context = await browser.newContext();
const page = await context.newPage();

// The same cookie as a browser sign-in, without the form.
const response = await context.request.post(
  `${orderly}/api/auth/login`,
  { data: { email: 'admin@orderly.test', password: 'orderly123' } },
);
if (!response.ok()) throw new Error(`HTTP ${response.status()}`);

await page.goto(`${orderly}/dashboard`);
// No web-first assertions here: wait for the report by hand.
await page
  .getByRole('table', { name: 'Sales by category' })
  .waitFor();
await page.screenshot({ path: 'dashboard.png', fullPage: true });
console.log('Saved dashboard.png');

// Nobody cleans up for you in library mode.
await context.close();
await browser.close();
