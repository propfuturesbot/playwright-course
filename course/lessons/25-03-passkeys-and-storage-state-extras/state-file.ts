import path from 'node:path';

// Cookies, local storage, IndexedDB and the passkey itself.
export const stateFile = path.join(
  __dirname,
  '../../../playwright/.auth/passkey.json',
);
