import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Each test signs in to a workspace of its own, so two
// workers never edit the same customer.
test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

for (const note of ['Call before delivery', 'Invoice monthly']) {
  test(`save the note "${note}"`, async ({ page }) => {
    await page.goto('/customers/cus_001/edit');
    await page.getByRole('textbox', { name: 'Notes' }).fill(note);
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(
      page.getByRole('heading', { name: 'Avery Abbot' }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole('tabpanel', { name: 'Overview' }),
    ).toContainText(note);
  });
}
