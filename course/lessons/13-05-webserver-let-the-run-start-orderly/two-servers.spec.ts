import { test, expect } from '@playwright/test';

test('both servers answer', async ({ request }, testInfo) => {
  const file = testInfo.config.configFile ?? '';
  test.skip(
    !file.endsWith('two-servers.config.ts'),
    'Needs two-servers.config.ts',
  );
  for (const port of [4100, 4101]) {
    const url = `http://localhost:${port}/api/health`;
    await expect(await request.get(url)).toBeOK();
  }
});
