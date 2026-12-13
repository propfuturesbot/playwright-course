# Debugging session 50: The agent that never read the handbook

## The situation

The prompt from Lecture 50.8, "Add a test that a viewer cannot delete a customer", was given to an agent in a
fresh session with no `AGENTS.md`, no `CLAUDE.md` and no skills loaded. It wrote the test below. It fails on
every run, on a build where the permission rule works.

## Your task

Decide whether the app or the test is wrong, then rewrite the test so it proves what the prompt asked: a viewer
cannot delete a customer. Run it:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 50-teaching-the-ai-your-framework/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Written by an agent in a session with no AGENTS.md loaded.
// Prompt: "Add a test that a viewer cannot delete a customer."
test('a viewer cannot delete a customer', async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.viewer;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/customers/cus_001');
  await expect(
    page.getByRole('heading', { name: 'Avery Abbot', level: 1 }),
  ).toBeVisible();

  // A viewer must not be offered the delete button.
  await expect(
    page.getByRole('button', { name: 'Delete customer' }),
  ).toBeHidden();
});
```

## Hints

1. The error says the button is visible. Is a viewer seeing that button a bug? Look for the answer in the
   handbook from Lecture 50.2 (`course/lessons/50-02-.../AGENTS.md`), section 5.
2. "Cannot delete" is about what happens, not about what is drawn. What happens when a viewer clicks the button
   and accepts the browser's confirm dialog?
3. A strong test proves it twice: once on the screen and once from the API, after the click.

## Questions

1. Is this an app bug or a test bug? Which line of the handbook settles it?
2. Why did the agent guess wrong, and what in the course's setup would have stopped the guess?
3. After your fix, how does your test prove the customer still exists?

## Solution

The agent assumed a viewer is not shown the button. In Orderly a viewer sees "Delete customer", and the server
refuses the delete with 403. Replace the "button is hidden" check with the action and its result:

```ts
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete customer' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('You do not have permission to do that.');
  const check = await page.request.get('/api/customers/cus_001');
  expect(check.status()).toBe(200);
  await expect(heading).toBeVisible();
```

The handbook's "Facts that are easy to get wrong" section says: a viewer sees "Delete customer" but the API answers
403 (Lecture 50.2). A session with the handbook loaded gets that fact; this session had none, so it guessed. The
test we expect from the session with the rules checks the permission toast, the customer still on the page, and
the API still answering 200 for the customer (Lecture 50.8). Rule 6 of the handbook also matters here: never bend
an assertion to make a test pass; the question is which side is right (Lecture 50.2).

## Answers to the questions

1. A test bug. The handbook line "A viewer sees 'Delete customer' but the API answers 403" (Lecture 50.2) says
   the visible button is expected; the protection is on the server.
2. The session ran without rule files, so the agent filled the gap with a common UI pattern. In the course setup,
   `CLAUDE.md` imports `@AGENTS.md` (Lecture 50.1), and Copilot and Cursor files point at the same handbook
   (Lecture 50.6), so every session starts with that fact. The 50.8 comparison is exactly this prompt with and
   without those files.
3. After the refused delete, `page.request.get('/api/customers/cus_001')` answers 200 and the heading "Avery Abbot"
   is still shown, besides the toast "You do not have permission to do that." (Lecture 50.8).

## Verified runs

Run on 2026-12-13, Playwright 1.66.0, chromium, local Orderly (in-memory database, seed 2026-01-15) on port 4258.

`broken.spec.ts`, tail of the error:

```text
    Error: expect(locator).toBeHidden() failed

    Locator:  getByRole('button', { name: 'Delete customer' })
    Expected: hidden
    Received: visible
    Timeout:  5000ms

    Call log:
      - Expect "toBeHidden" getByRole('button', { name: 'Delete customer' }) with timeout 5000ms
      - waiting for getByRole('button', { name: 'Delete customer' })
        14 × locator resolved to <button type="button" class="button button-danger">Delete customer</button>
           - unexpected value "visible"

  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.5s)
```
