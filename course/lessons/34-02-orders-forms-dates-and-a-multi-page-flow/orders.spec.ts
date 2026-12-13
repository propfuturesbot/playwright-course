import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { CustomerBuilder } from './customer-builder';
import { OrderFlow } from './order-flow';

// "Today" for the browser: the seed day of the CI database.
const today = new Date('2026-01-15T12:00:00Z');

test.describe('orders', () => {
  test.beforeEach(async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.manager);
    await page.clock.setFixedTime(today);
  });

  test('a manager places an order due in 3 days', {
    tag: '@smoke',
  }, async ({
    page,
  }) => {
    // Setup through the API: page.request carries the session.
    const customer = await new CustomerBuilder()
      .named('Mara Quill')
      .create(page.request);

    await new OrderFlow(page).place({
      customer: customer.name,
      product: 'Task chair ($189.00)',
      quantity: 2,
      dueDay: 'Sunday, January 18, 2026',
    });

    await expect(
      page.getByRole('heading', { name: /^Order ORD-\d+$/ }),
    ).toBeVisible();
    await expect(page.getByTestId('order-total')).toHaveText(
      '$378.00',
    );
    const due = page.getByText('Due in 3 days');
    await expect(due).toBeVisible();
    await expect(due).toHaveAttribute('title', 'Jan 18, 2026');
  });

  test.describe('far east of UTC', () => {
    // 2 a.m. on January 16 in this time zone.
    test.use({ timezoneId: 'Pacific/Kiritimati' });

    test('the due label still counts UTC days', async ({
      page,
    }) => {
      const customer = await new CustomerBuilder()
        .named('Theo Brandt')
        .create(page.request);

      await new OrderFlow(page).place({
        customer: customer.name,
        product: 'Bookshelf ($99.00)',
        quantity: 1,
        dueDay: 'Sunday, January 18, 2026',
      });

      await expect(page.getByText('Due in 3 days')).toBeVisible();
    });
  });
});
