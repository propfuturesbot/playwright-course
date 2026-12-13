import { mergeTests } from '@playwright/test';
import { test as pagesTest } from './pages';
import { test as apiTest } from './api';
import { test as flowsTest } from './flows';

// The one `test` every spec imports. Each module stays small;
// they are combined here, once.
export const test = mergeTests(pagesTest, apiTest, flowsTest);
export { expect } from '@playwright/test';
