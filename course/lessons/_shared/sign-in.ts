import type { Page } from '@playwright/test';

export type Credentials = { email: string; password: string };

// Signs in without the form. page.request shares its cookies
// with the page, so the session cookie lands in the browser.
export async function signIn(
  page: Page,
  user: Credentials,
): Promise<void> {
  const response = await page.request.post('/api/auth/login', {
    data: { email: user.email, password: user.password },
  });
  if (!response.ok()) {
    throw new Error(`Sign-in failed: HTTP ${response.status()}`);
  }
}
