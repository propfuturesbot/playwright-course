import { mergeTests, expect } from '@playwright/test';
import { test as uiTest } from './ui-fixtures';
import { test as dataTest } from './data-fixtures';

// One test object with the fixtures of both modules.
export const test = mergeTests(uiTest, dataTest);
export { expect };
