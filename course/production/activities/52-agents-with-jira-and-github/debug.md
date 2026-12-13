# Debugging session 52: The test that trusted the screen over the ticket

## The situation

The agent read the Jira story "A manager can export the customers table as CSV", wrote scenario CSV-01, and a
person approved it. The agent then wrote the test below and drafted a pull request. CI is red on it, against a
healthy Orderly. Nothing in this session calls Jira or GitHub: the story text is in
`course/lessons/52-02-from-ticket-to-test-plan-to-pr/story.md`, and the ticket link is only an annotation.

## Your task

Decide whether the export or the test is wrong, using the story's acceptance criteria, and fix the test. Run it:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 52-agents-with-jira-and-github/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

// CSV-01, written by the agent from the Jira story. The ticket
// link is an annotation; no Jira or GitHub call is made here.
test('CSV-01 a manager exports every customer', {
  annotation: { type: 'issue', description: 'CSV export story' },
}, async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.manager;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/customers');
  await expect(
    page.getByText('Showing 1 to 10 of 60 customers'),
  ).toBeVisible();
  const table = page.getByRole('table', { name: 'Customers' });
  const visibleRows = await table.getByRole('row').count();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('customers.csv');
  const text = await readFile(await file.path(), 'utf8');
  const rows = text.split('\r\n').filter(Boolean);

  // Header plus one line per customer row in the table.
  expect(rows).toHaveLength(visibleRows);
});
```

## Hints

1. Compare the two numbers in the error with the text the test waits for on the page.
2. Read acceptance criterion 3 in `story.md`, word by word. Which number does it ask for?
3. Where did the agent's expected number come from: the ticket, or what it saw on the screen?

## Questions

1. Is the export wrong or the test? Which sentence of the story decides it?
2. Scenario CSV-01 in `scenarios.md` was approved by a person. Did the approved row already say the right thing?
3. Why is "the number of rows the table shows" a weak oracle for an export test?

## Solution

The export is right: it holds every matching customer, not only the visible page. The test must expect the header
plus all 60 customers, and the header itself:

```ts
  // Acceptance criterion 3: one row per matching customer, not
  // only the visible page. Header plus all 60.
  expect(rows[0]).toBe(
    'id,name,email,phone,company,country,status,tier,createdAt',
  );
  expect(rows).toHaveLength(61);
```

Story criterion 3 says the file has "one row per customer that matches the current filters, not only the visible
page", and the approved scenario CSV-01 expects "header plus 60 rows (all pages, not 10)" (Lecture 52.2). The page
shows "Showing 1 to 10 of 60 customers", so the table holds 10 rows plus a header row, 11 in all, which is the
number the agent used. The chain in 52.2 has the person approve scenarios before code; the review of the tests
against those approved rows is the second human check, before a person merges the draft pull request
(Lectures 52.2, 52.3).

## Answers to the questions

1. The test. Criterion 3: one row per matching customer, "not only the visible page" (Lecture 52.2). A fresh
   workspace has 60 customers, so the file has 61 lines with the header.
2. Yes. CSV-01's expected column reads "`customers.csv` downloads: header plus 60 rows (all pages, not 10)"
   (Lecture 52.2). The agent's code did not follow the approved row; reviewing the test against the row catches it.
3. It copies the app's paging into the expectation. The story's point is that the export ignores paging, so a
   count taken from the screen asserts the opposite of the requirement, and it would pass on a broken export that
   only wrote the visible page.

## Verified runs

Run on 2026-12-13, Playwright 1.66.0, chromium, local Orderly (in-memory database, seed 2026-01-15) on port 4258.
No Jira or GitHub call is made.

`broken.spec.ts`, tail of the error (the received array is cut here):

```text
    Error: expect(received).toHaveLength(expected)

    Expected length: 11
    Received length: 61
    Received array:  ["id,name,email,phone,company,country,status,tier,createdAt", "cus_001,Avery Abbot,...", …]

  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.6s)
```
