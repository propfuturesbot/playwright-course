import { test as workspace } from './workspace';
import { PlaceOrderFlow } from '../flows/place-order-flow';

export const test = workspace.extend<{
  placeOrder: PlaceOrderFlow;
}>({
  placeOrder: async ({ page }, use) => {
    await use(new PlaceOrderFlow(page));
  },
});
