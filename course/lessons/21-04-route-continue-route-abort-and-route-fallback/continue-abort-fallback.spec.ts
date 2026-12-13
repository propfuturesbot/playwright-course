import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('block every image on the shop page', async ({ page }) => {
  const blocked: string[] = [];
  page.on('requestfailed', (request) => {
    blocked.push(request.url());
  });

  await page.route('**/*', async (route) => {
    if (route.request().resourceType() === 'image') {
      await route.abort();
    } else {
      await route.continue();
    }
  });

  await page.goto('/shop');

  await expect(
    page.getByRole('heading', { name: 'Task chair' }),
  ).toBeVisible();
  await expect.poll(() => blocked.length).toBeGreaterThan(0);
  expect(blocked.every((url) => url.endsWith('.webp'))).toBe(true);
});

test('slow down one API call with a header', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.route('**/api/widgets/rates', async (route) => {
    await route.continue({
      headers: {
        ...route.request().headers(),
        'x-orderly-delay': '2000',
      },
    });
  });

  await page.goto('/dashboard');

  await expect(page.getByText('Loading rates...')).toBeVisible();
  await expect(page.getByText('USD to EUR')).toBeVisible();
});

test('fallback hands the request to the earlier route', async ({
  page,
}) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });

  // Registered first, so it runs last: every API call is slow.
  await page.route('**/api/**', async (route) => {
    await route.continue({
      headers: {
        ...route.request().headers(),
        'x-orderly-delay': '1500',
      },
    });
  });
  // Registered last, so it runs first: only weather fails.
  await page.route('**/api/**', async (route) => {
    if (route.request().url().endsWith('/api/widgets/weather')) {
      await route.abort();
    } else {
      await route.fallback();
    }
  });

  await page.goto('/dashboard');

  await expect(
    page.getByText('Weather is unavailable.'),
  ).toBeVisible();
  await expect(page.getByText('Loading rates...')).toBeVisible();
  await expect(page.getByText('USD to EUR')).toBeVisible();
});
