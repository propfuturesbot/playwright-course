import { expect as baseExpect } from '@playwright/test';
import type { Locator } from '@playwright/test';

// One name for "this order row shows this status".
export const expect = baseExpect.extend({
  async toShowOrderStatus(
    row: Locator,
    status: string,
    options?: { timeout?: number },
  ) {
    const name = 'toShowOrderStatus';
    // Cells after the order number: Customer, Status, ...
    const statusCell = row.getByRole('cell').nth(1);
    let pass: boolean;
    let actual: string | undefined;
    try {
      const check = this.isNot
        ? baseExpect(statusCell).not
        : baseExpect(statusCell);
      await check.toHaveText(status, options);
      pass = !this.isNot;
    } catch {
      pass = this.isNot;
      actual =
        (await statusCell.textContent({ timeout: 1000 })) ??
        undefined;
    }

    const message = () =>
      this.utils.matcherHint(name, undefined, undefined, {
        isNot: this.isNot,
      }) +
      '\n\n' +
      `Expected: ${this.isNot ? 'not ' : ''}` +
      `${this.utils.printExpected(status)}\n` +
      (actual === undefined
        ? ''
        : `Received: ${this.utils.printReceived(actual)}`);

    return { message, pass, name, expected: status, actual };
  },
});
