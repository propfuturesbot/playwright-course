import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const rooms = [
  { path: '/dashboard', heading: 'Dashboard' },
  { path: '/customers', heading: 'Customers' },
  { path: '/orders/new', heading: 'New order' },
  { path: '/tasks', heading: 'Tasks' },
];

test('walk round the back office', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  for (const { path, heading } of rooms) {
    await page.goto(path);
    await expect(
      page.getByRole('heading', { name: heading, level: 1 }),
    ).toBeVisible();
    await expect(page).toHaveTitle(`${heading} · Orderly`);
  }
});
