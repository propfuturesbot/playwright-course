import { existsSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The same modes as trace; the object form adds size and labels.
test.use({
  video: {
    mode: 'on',
    size: { width: 1280, height: 720 },
    show: {
      actions: { position: 'top-right' },
      test: { position: 'top-left' },
    },
  },
});

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

async function placeAnOrder(page: Page) {
  await page.goto('/orders/new');
  await page.getByRole('combobox', { name: 'Customer' })
    .fill('Imani');
  await page.getByRole('option', { name: 'Imani Abbot' }).click();
  await page.getByRole('combobox', { name: 'Product' })
    .selectOption('Task chair ($189.00)');
  await page.getByRole('button', { name: 'Increase' }).click();
  await expect(page.getByTestId('order-total'))
    .toHaveText('$378.00');
  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();
  await expect(
    page.getByRole('heading', { name: /ORD-\d+/ }),
  ).toBeVisible();
}

test('the order flow, on video', async ({ page }) => {
  await placeAnOrder(page);
  const video = page.video();
  expect(video).not.toBeNull();
  // The file is written when the page or context closes.
  await page.close();
  expect(existsSync(await video!.path())).toBe(true);
});

test('an annotated film for support', async ({ page }, info) => {
  const film = info.outputPath('order-flow.webm');
  await page.screencast.start({ path: film });
  await page.screencast.showChapter('Placing an order', {
    description: 'Two task chairs for Imani Abbot',
  });
  await page.screencast.showActions({ position: 'bottom' });

  await placeAnOrder(page);

  await page.screencast.stop();
  expect(existsSync(film)).toBe(true);
});
