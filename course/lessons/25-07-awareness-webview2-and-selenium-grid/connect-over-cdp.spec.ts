import { test, expect, chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// A WebView2 app is started with a debugging port. Here a plain
// Chromium plays that app, so the run works on any machine.
const cdp = 'http://127.0.0.1:9333';

test('attach to a running browser over CDP', async () => {
  const app = spawn(chromium.executablePath(), [
    '--remote-debugging-port=9333',
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'app-'))}`,
    '--headless',
    '--no-sandbox',
    'about:blank',
  ]);

  try {
    // Wait until the app answers on its debugging port.
    await expect
      .poll(() =>
        fetch(`${cdp}/json/version`).then((r) => r.ok, () => false),
      )
      .toBe(true);

    // Playwright did not launch this browser: it attaches.
    const browser = await chromium.connectOverCDP(cdp);
    console.log('connected to', browser.version());

    // The app's own window: its first context and first page.
    const context = browser.contexts()[0];
    const page = context.pages()[0];
    await page.goto('http://localhost:4100/login');
    await expect(
      page.getByRole('heading', { name: 'Sign in' }),
    ).toBeVisible();

    await browser.close();
  } finally {
    app.kill();
  }
});
