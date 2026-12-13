import path from 'node:path';

// Where the setup project leaves the seeded workspace's users.
// playwright/.auth/ is git-ignored.
export const seedFile = path.join(
  __dirname,
  '../../../playwright/.auth/seeded-workspace.json',
);
