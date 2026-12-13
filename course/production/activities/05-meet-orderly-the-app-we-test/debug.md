# Debugging session 5: The manager who could not save

## The situation

The test should prove that a manager can create a customer. It creates its own fresh workspace, signs in, fills the new-customer form and expects the "Customer saved" notification. The form is filled correctly, the Save click works, yet the notification never arrives and the test fails after 5 seconds.

## Your task

Find out why the test fails and fix `debug/broken.spec.ts` so it passes for the right reason. Look at what is on the page when the test fails (the `error-context.md` page snapshot or the trace), not only at the assertion.
Run it from the repository root (the shared config starts Orderly with an in-memory database and stops it after the
run; use any port where nothing is running, because a server already on that port is reused):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4251 npx playwright test -c course/production/activities 05-meet-orderly-the-app-we-test/debug/broken.spec.ts
```

Do not look at `debug/fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// A manager may create customers. Own workspace, so no clashes.
test('manager can create a customer', async ({ page }) => {
  const workspace = await page.request.post('/api/test/workspaces');
  const { users } = await workspace.json();
  const { viewer } = users;
  await page.request.post('/api/auth/login', {
    data: { email: viewer.email, password: viewer.password },
  });

  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill('noor.haddad@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');
});
```

## Hints

1. The notification region is empty: `Received string: ""`. Was the customer saved at all? What else is on the page in the snapshot?
2. Read the message the form shows. Which of Orderly's three roles gets that message on a save?
3. Check which user from the fresh workspace the test signs in as.

## Questions

1. What did the page show instead of "Customer saved", and what did the API answer?
2. Why does this test create its own workspace instead of signing in as `manager@orderly.test`?
3. How would you change the test name or code so a reader sees at once which role it uses?

## Solution

```ts
  const { manager } = users;
  await page.request.post('/api/auth/login', {
    data: { email: manager.email, password: manager.password },
  });
```

The test destructures `viewer` from the workspace users, so it signs in as the viewer. The viewer can only read: the save is refused with 403 and the form shows the alert "You do not have permission to do that." (Lecture 5.1). The manager can create customers, so signing in as the workspace's manager makes "Customer saved" appear. The fresh workspace comes from `POST /api/test/workspaces`, which returns an admin, a manager and a viewer (Lecture 5.2).

## Answers to the questions

1. The alert "You do not have permission to do that." The API answered 403 for the viewer's save (Lecture 5.1).
2. A fresh workspace has its own copy of the seed data, so the customer the test creates never changes the shared demo data and cannot clash with other tests (Lectures 5.1, 5.2).
3. Name the variable after the role the test is about and use it in one place, for example `const { manager } = users;`, so the role and the test title agree (Lecture 5.1 tests each role in its own test).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, chromium, `ORDERLY_PORT=4251`, paths shortened). The broken file failed 3 times out of 3 with `--repeat-each=3`.

`broken.spec.ts`, tail of the error:

```text
    Error: expect(locator).toContainText(expected) failed

    Locator: getByRole('status', { name: 'Notifications' })
    Expected substring: "Customer saved"
    Received string:    ""
    Timeout: 5000ms

    Call log:
      - Expect "toContainText" getByRole('status', { name: 'Notifications' }) with timeout 5000ms
      - waiting for getByRole('status', { name: 'Notifications' })
        14 × locator resolved to <div role="status" aria-live="polite" class="toast-region" aria-label="Notifications"></div>
           - unexpected value ""

    > 19 |   ).toContainText('Customer saved');

  1 failed

From error-context.md (page snapshot):
    - alert: You do not have permission to do that.
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.6s)
```
