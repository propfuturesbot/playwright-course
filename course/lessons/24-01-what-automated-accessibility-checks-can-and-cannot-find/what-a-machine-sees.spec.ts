import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// A button a screen reader can announce: "- button "Place order"".
const named = /^- button ".+"/;

test('every button on the order form has a name', async ({
  page,
}) => {
  const users = await createWorkspace(page.request);
  await signIn(page, users.admin);
  await page.goto('/orders/new');
  const form = page.getByRole('form', { name: 'Order' });
  await form.getByRole('button', { name: 'Place order' }).waitFor();
  const buttons = await form.getByRole('button').all();
  expect(buttons.length).toBeGreaterThan(0);
  for (const button of buttons) {
    const snapshot = await button.ariaSnapshot();
    console.log(snapshot);
    expect(snapshot).toMatch(named);
  }
});

test('a button with only an icon has no name', async ({
  page,
}) => {
  await page.setContent(`
    <button><svg width="16" height="16"></svg></button>
  `);

  // This is the kind of problem a machine finds every time.
  const snapshot = await page.getByRole('button').ariaSnapshot();
  console.log(snapshot);
  expect(snapshot).not.toMatch(named);
});

test('the order is recorded, not judged', async ({ page }) => {
  const users = await createWorkspace(page.request);
  await signIn(page, users.admin);
  await page.goto('/orders/new');

  // The machine can say what comes in which order...
  await expect(
    page.getByRole('form', { name: 'Order' }),
  ).toMatchAriaSnapshot(`
    - combobox "Customer"
    - group "Line items"
    - textbox "Due date"
    - radiogroup "Priority"
    - button "Place order"
    - button "Save draft"
    - link "Cancel"
  `);
  // ...but whether that order makes sense needs a person.
});
