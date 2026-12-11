import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.describe('dialogs practice page', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    await page.goto('http://localhost:4100/playground/dialogs');
  });

  test('no listener: Playwright dismisses', async ({ page }) => {
    const showConfirm = page.getByRole('button', {
      name: 'Show confirm',
    });
    await showConfirm.click();

    await expect(page.getByText('Confirm result:')).toHaveText(
      'Confirm result: Dismissed',
    );
  });

  test('a listener accepts the confirm', async ({ page }) => {
    // Register before the click that opens the dialog.
    page.on('dialog', (dialog) => dialog.accept());

    const showConfirm = page.getByRole('button', {
      name: 'Show confirm',
    });
    await showConfirm.click();

    await expect(page.getByText('Confirm result:')).toHaveText(
      'Confirm result: Accepted',
    );
  });

  test('answer one prompt, read its text', async ({ page }) => {
    const questions: string[] = [];
    page.once('dialog', (dialog) => {
      questions.push(dialog.message());
      return dialog.accept('Spring launch');
    });

    await page.getByRole('button', { name: 'Show prompt' }).click();

    await expect(page.getByText('Prompt result:')).toHaveText(
      'Prompt result: Answered "Spring launch"',
    );
    expect(questions).toEqual([
      'What should we call this project?',
    ]);
  });

  test('the leave-page guard asks first', async ({ page }) => {
    await page
      .getByRole('switch', { name: 'Ask before leaving this page' })
      .click();

    let asked = 0;
    page.on('dialog', (dialog) => {
      asked += 1;
      return dialog.accept();
    });
    // Runs the page's beforeunload handler; does not wait.
    await page.close({ runBeforeUnload: true });

    await expect.poll(() => asked).toBe(1);
    await expect.poll(() => page.isClosed()).toBe(true);
  });
});

test('delete a customer after the confirm', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('http://localhost:4100/customers/cus_021');

  page.once('dialog', (dialog) => dialog.accept());
  await page
    .getByRole('button', { name: 'Delete customer' })
    .click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer deleted');
});
