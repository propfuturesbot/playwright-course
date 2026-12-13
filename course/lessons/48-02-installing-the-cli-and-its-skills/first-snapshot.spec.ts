import { test, expect } from '@playwright/test';

// The part of the first `playwright-cli snapshot` of /login
// the agent needs: the form, by role and name.
test('the sign-in form in the first snapshot', async ({ page }) => {
  await page.goto('/login');

  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Sign in" [level=1]
    - textbox "Email"
    - textbox "Password"
    - button "Sign in" [disabled]
  `);
});
