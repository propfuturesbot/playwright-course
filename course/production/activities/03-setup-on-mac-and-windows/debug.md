# Debugging session 3: The sign-in that never happens

## The situation

The test from lecture 3.4 should sign in on Orderly's login form and land on the dashboard. After a copy-paste edit it runs for 30 seconds and fails with only "Test timeout of 30000ms exceeded." The terminal gives you almost nothing to go on.

## Your task

Find out why the test fails and fix `debug/broken.spec.ts` so it passes for the right reason. This is the case the VS Code extension is for: run it from the Testing sidebar with Show Browser on, or set a breakpoint on the click and choose Debug Test. Without VS Code, open the `error-context.md` file the run prints, or run with `--headed`.
Run it from the repository root (the shared config starts Orderly with an in-memory database and stops it after the
run; use any port where nothing is running, because a server already on that port is reused):

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4251 npx playwright test -c course/production/activities 03-setup-on-mac-and-windows/debug/broken.spec.ts
```

Do not look at `debug/fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Run it from the Testing sidebar with Show Browser on, or set
// a breakpoint on the click and choose Debug Test.
test('sign in and land on the dashboard', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Email').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
```

## Hints

1. The terminal only says the test timed out. Which line was running when the time ran out? Step through it with Debug Test.
2. With Show Browser on, look at both fields of the form just before the click. What is in each one?
3. In Orderly, the "Sign in" button stays disabled until both fields are filled. What does a click do with a disabled button?

## Questions

1. What did the page snapshot show in the Email field, the Password field and the button?
2. Why did the run wait 30 seconds instead of failing at the click straight away?
3. Which VS Code extension feature shows this bug fastest, and why?

## Solution

```ts
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
```

The second `fill` targets `Email` again, so the password goes into the Email field and Password stays empty. Orderly's "Sign in" button is disabled until both fields are filled (Lecture 3.4, from the running app), and the click waits for the button to be enabled (Lecture 2.6), so it waited until the 30 second test timeout. Show Browser or a breakpoint with Debug Test shows the wrong field at once (Lecture 3.4).

## Answers to the questions

1. `textbox "Email"` contained `orderly123`, `textbox "Password"` was empty, and `button "Sign in" [disabled]`.
2. Before a click Playwright waits for the element to be visible, stable and enabled (Lecture 2.6). The button never became enabled, so the click waited until the 30 second test timeout ended the test.
3. Show Browser, or a breakpoint on the click with Debug Test: you see the form beside the code and the wrong field is obvious (Lecture 3.4). The terminal only shows the timeout.

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, chromium, `ORDERLY_PORT=4251`, paths shortened). This tail is from a run with `--trace=off`. With the shared config's `trace: 'retain-on-failure'`, the timed-out run sometimes adds `ENOENT ... .playwright-artifacts-0/traces/...` lines after the timeout message; they are about saving the trace, not about the bug.

`broken.spec.ts`, tail of the error:

```text
  ✘  1 …/03-setup-on-mac-and-windows/debug/broken.spec.ts:5:1 › sign in and land on the dashboard (30.0s)

  1) …/03-setup-on-mac-and-windows/debug/broken.spec.ts:5:1 › sign in and land on the dashboard

    Test timeout of 30000ms exceeded.

    Error Context: …/03-setup-on-mac-and-window-4e9a5-n-and-land-on-the-dashboard/error-context.md

  1 failed

From error-context.md (page snapshot):
              - textbox "Email" [active] [ref=e57]: orderly123
              - textbox "Password" [ref=e60]
            - button "Sign in" [disabled] [ref=e61]
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.5s)
```
