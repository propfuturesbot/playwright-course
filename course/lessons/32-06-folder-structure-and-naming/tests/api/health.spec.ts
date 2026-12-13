import { test, expect } from '../../src/fixtures';

test('the API answers on health', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
});
