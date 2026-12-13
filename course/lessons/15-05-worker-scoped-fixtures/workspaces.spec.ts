import { test, expect } from './fixtures';
import { signIn } from '../_shared/sign-in';

const pages = ['/dashboard', '/customers', '/orders', '/tasks'];

for (const path of pages) {
  test(`${path} shows my worker's workspace`, async ({
    page,
    workspace,
  }) => {
    console.log(`${path}: ${workspace.name}`);
    await signIn(page, workspace.admin);
    await page.goto(path);
    await expect(page.getByTestId('workspace-name')).toHaveText(
      workspace.name,
    );
  });
}
