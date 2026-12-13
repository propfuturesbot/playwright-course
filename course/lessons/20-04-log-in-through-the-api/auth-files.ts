import path from 'node:path';

const authDir = path.join(__dirname, '../../../playwright/.auth');

export const uiAuthFile = path.join(authDir, 'ui-admin.json');
export const apiAuthFile = path.join(authDir, 'api-admin.json');
