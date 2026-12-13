import { test as workspace } from './workspace';
import { ApiClient } from '../api/api-client';

export const test = workspace.extend<{ api: ApiClient }>({
  api: async ({ baseURL, users }, use) => {
    const api = await ApiClient.create(
      baseURL!,
      users.admin.token,
    );
    await use(api);
    await api.dispose();
  },
});
