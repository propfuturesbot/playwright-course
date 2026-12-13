import { defineConfig } from '@playwright/test';
import byFile from './by-file.config';

// Shards now get single tests, balanced across the suite.
export default defineConfig({
  ...byFile,
  fullyParallel: true,
});
