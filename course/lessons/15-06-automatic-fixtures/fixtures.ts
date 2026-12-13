import { test as base, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

export const test = base.extend<{ consoleWatch: void }>({
  // auto: runs for every test, even if no test asks for it.
  consoleWatch: [async ({ page }, use, testInfo) => {
    const lines: string[] = [];
    page.on('console', (message) => {
      lines.push(`${message.type()}: ${message.text()}`);
    });
    page.on('pageerror', (error) => {
      lines.push(`uncaught: ${error.message}`);
    });

    await use();

    // Only when the test did not end the way it should.
    if (testInfo.status !== testInfo.expectedStatus) {
      const file = testInfo.outputPath('console.txt');
      await writeFile(file, lines.join('\n'));
      await testInfo.attach('console', { path: file });
    }
  }, { auto: true }],
});

export { expect };
