import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const admin = {
  email: 'admin@orderly.test',
  password: 'orderly123',
};

test.beforeEach(async ({ page }) => {
  await signIn(page, admin);
});

// The same tree the agent reads: roles and names, no pixels.
test('the customers row the agent reads', async ({ page }) => {
  await page.goto('/customers');

  const row = page.getByRole('row', { name: /Avery Abbot/ });
  await expect(row).toMatchAriaSnapshot(`
    - rowheader "Avery Abbot":
      - link "Avery Abbot"
    - cell "Bluefern Supply"
    - cell "avery.abbot@example.test"
  `);
});

// A canvas is one node in the tree; the drawing is invisible.
test('a canvas is one node in the tree', async ({ page }) => {
  await page.goto('/playground/mouse');
  const name = 'Drawing canvas';
  const region = page.getByRole('region', { name });
  const canvas = region.getByRole('img', { name });
  await expect(region).toContainText('Strokes: 0, points: 0');

  // What vision mode does: move the mouse by coordinates.
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('The canvas has no box');
  await page.mouse.move(box.x + 50, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 350, box.y + 130);
  await page.mouse.up();

  await expect(region).toContainText('Strokes: 1');
});
