import { mergeExpects } from '@playwright/test';
import { expect as apiExpect } from './api-matchers';
import { expect as uiExpect } from './ui-matchers';

// The one expect every spec imports.
export const expect = mergeExpects(apiExpect, uiExpect);
export { test } from '@playwright/test';
