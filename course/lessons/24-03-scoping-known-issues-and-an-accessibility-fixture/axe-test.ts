import { test as base } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

type AxeFixtures = { makeAxeBuilder: () => AxeBuilder };

// One Axe setup for every test: the same WCAG tags everywhere.
export const test = base.extend<AxeFixtures>({
  makeAxeBuilder: async ({ page }, use) => {
    const makeAxeBuilder = () =>
      new AxeBuilder({ page }).withTags([
        'wcag2a',
        'wcag2aa',
        'wcag21a',
        'wcag21aa',
      ]);
    await use(makeAxeBuilder);
  },
});

export { expect } from '@playwright/test';
