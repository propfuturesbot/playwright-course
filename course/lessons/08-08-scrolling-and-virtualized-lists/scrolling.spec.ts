import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/waiting');
});

test('an action scrolls the element into view', async ({
  page,
}) => {
  const firstRow = page.getByText('Row 1', { exact: true });
  await expect(firstRow).not.toBeInViewport();

  await firstRow.hover();

  await expect(firstRow).toBeInViewport();
});

test('an infinite feed: scroll to load more', async ({
  page,
}) => {
  const feed = page.getByRole('group', { name: 'Activity feed' });
  await expect(page.getByText('Showing 20 of 200')).toBeVisible();

  await feed.getByText('Scroll for more').scrollIntoViewIfNeeded();
  await expect(page.getByText('Showing 40 of 200')).toBeVisible();

  // The wheel scrolls whatever is under the mouse pointer.
  await feed.hover();
  await page.mouse.wheel(0, 2000);
  await expect(page.getByText('Showing 60 of 200')).toBeVisible();
});

test('a virtual list: scroll the box, then the row exists', async ({
  page,
}) => {
  const box = page.getByRole('group', { name: 'Inventory rows' });
  const row = box.getByText('Row 9000', { exact: true });
  await expect(row).toHaveCount(0);

  // Each row is 32 pixels high, so row 9000 starts here.
  await box.evaluate((element) => {
    element.scrollTop = 8999 * 32;
  });

  await expect(row).toBeVisible();
});
