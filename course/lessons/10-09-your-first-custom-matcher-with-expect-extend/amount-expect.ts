import { expect as baseExpect } from '@playwright/test';
import type { Locator } from '@playwright/test';

export { test } from '@playwright/test';

// 25800 cents -> "$258.00", the way Orderly shows money.
const dollars = (cents: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);

export const expect = baseExpect.extend({
  async toHaveAmount(
    locator: Locator,
    cents: number,
    options?: { timeout?: number },
  ) {
    const name = 'toHaveAmount';
    const expected = dollars(cents);
    let pass: boolean;
    let actual: unknown;
    try {
      const check = this.isNot
        ? baseExpect(locator).not
        : baseExpect(locator);
      await check.toHaveText(expected, options);
      pass = true;
    } catch (error) {
      const failed = error as {
        matcherResult?: { actual?: unknown };
      };
      actual = failed.matcherResult?.actual;
      pass = false;
    }
    if (this.isNot) {
      pass = !pass;
    }

    const message = () =>
      this.utils.matcherHint(name, undefined, undefined, {
        isNot: this.isNot,
      }) +
      '\n\n' +
      `Locator: ${locator}\n` +
      `Expected: ${this.isNot ? 'not ' : ''}` +
      `${this.utils.printExpected(expected)}\n` +
      `Received: ${this.utils.printReceived(actual)}`;

    return { message, pass, name, expected, actual };
  },
});
