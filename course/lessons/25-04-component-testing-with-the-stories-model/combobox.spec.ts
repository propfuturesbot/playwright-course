import { test, expect } from '@playwright/test';

// Story: app/web/src/components/Combobox.story.tsx, "Countries".
test('typing filters the countries', async ({ mount }) => {
  const component = await mount('Combobox/Countries');
  const country = component.getByRole('combobox', {
    name: 'Country',
  });

  await country.fill('ger');

  await expect(component.getByRole('option')).toHaveText([
    'Germany',
    'Nigeria',
  ]);
  await component.getByRole('option', { name: 'Germany' }).click();
  await expect(component.getByTestId('value')).toHaveValue('DE');
});

test('arrow keys and Enter choose a country', async ({
  mount,
}) => {
  const component = await mount('Combobox/Countries');
  const country = component.getByRole('combobox', {
    name: 'Country',
  });

  // The first press opens the list, the second moves down one.
  await country.press('ArrowDown');
  await country.press('ArrowDown');
  await country.press('Enter');

  await expect(country).toHaveValue('Australia');
  await expect(component.getByTestId('value')).toHaveValue('AU');
});

test('a new error keeps the chosen country', async ({
  mount,
}) => {
  const component = await mount('Combobox/Countries');
  const country = component.getByRole('combobox', {
    name: 'Country',
  });
  await country.fill('fra');
  await component.getByRole('option', { name: 'France' }).click();

  // New props, same component: its state survives.
  await component.update({ error: 'Check the country.' });

  await expect(component.getByText('Check the country.'))
    .toBeVisible();
  await expect(country).toHaveValue('France');
  await expect(component.getByTestId('value')).toHaveValue('FR');
});
