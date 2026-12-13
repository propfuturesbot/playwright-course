import path from 'node:path';

// playwright/.auth/ is listed in .gitignore: never commit it.
export const authFile = path.join(
  __dirname,
  '../../../playwright/.auth/api-login.json',
);
