import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Known flaky: the courier arrives after 1 to 4 seconds, and
// this test gives it only 2.5. Quarantined until the fix lands.
test(
  'the courier arrives',
  {
    tag: '@quarantine',
    annotation: {
      type: 'issue',
      description: 'https://tracker.example.test/ORD-538',
    },
  },
  async ({ page }) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    await page.goto('/playground/waiting');
    await expect(
      page.getByText('The courier has arrived'),
    ).toBeVisible({ timeout: 2_500 });
  },
);
