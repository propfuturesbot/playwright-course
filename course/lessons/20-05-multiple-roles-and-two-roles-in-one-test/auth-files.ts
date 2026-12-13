import path from 'node:path';

const authDir = path.join(__dirname, '../../../playwright/.auth');

export const authFile = {
  admin: path.join(authDir, 'admin.json'),
  manager: path.join(authDir, 'manager.json'),
  viewer: path.join(authDir, 'viewer.json'),
};
