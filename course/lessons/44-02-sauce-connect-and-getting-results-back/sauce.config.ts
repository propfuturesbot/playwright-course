import { defineConfig } from '@playwright/test';

// ORDERLY_URL comes from the env block of .sauce/config.yml.
// orderly.test is a name for 127.0.0.1 on the machine that
// runs Sauce Connect (an /etc/hosts line), so the request goes
// through the tunnel instead of to the VM's own localhost.
export default defineConfig({
  testDir: '.',
  reporter: [['list'], ['junit', { outputFile: 'junit.xml' }]],
  use: {
    baseURL: process.env.ORDERLY_URL ?? 'http://localhost:4100',
  },
});
