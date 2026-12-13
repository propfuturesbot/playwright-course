import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// A named function: typed parameters in, a typed string out.
function fullName(first: string, last: string): string {
  return `${first} ${last}`;
}

// The same recipe as an arrow function.
const fullNameArrow = (first: string, last: string): string =>
  `${first} ${last}`;

// test() takes a title and a callback: an async arrow
// function that Playwright calls later with the fixtures.
test('the helper names a real customer', async ({ page }) => {
  const name = fullName('Avery', 'Abbot');
  expect(fullNameArrow('Avery', 'Abbot')).toBe(name);

  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');

  await expect(
    page.getByRole('link', { name, exact: true }),
  ).toBeVisible();
});
