# 7.1 What a locator really is

- **Type:** demo
- **Code:** `locator.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A locator is a description of how to find an element, and it searches the page each time it is used. The first test
builds the "first name in the Customers table" locator before the page is even open, sees "Avery Abbot", clicks the
Name column header so the table re-renders in the other order, and the same locator now finds "Jonas Lowry". The
second test shows a locator that matches the Actions button of all ten rows (`toHaveCount(10)`), then narrows it to
one row before clicking, and opens that customer's edit page. Each test signs up a fresh workspace, so the seed is
always the same.

## Commands on camera

```sh
npx playwright test locator.spec.ts
```

Real result on 2026-12-13: `2 passed`, with the default config and again with workers 1, video on and slowMo 500.

## Deliberate failure

Act on the locator that matches ten buttons (do not commit it):

- old text: `  await expect(actions).toHaveCount(10);`
- new text: `  await actions.click();`

Real output on 2026-12-13, run on a temporary copy:

```text
    Error: locator.click: Error: strict mode violation: getByRole('button', { name: /^Actions for/ }) resolved to 10 elements:
        1) <button type="button" class="icon-button" aria-haspopup="menu" aria-expanded="false" id="customer-actions-cus_001" aria-label="Actions for Avery Abbot">…</button> aka getByRole('button', { name: 'Actions for Avery Abbot' })
        2) <button ... aria-label="Actions for Avery Calloway">…</button> aka getByRole('button', { name: 'Actions for Avery Calloway' })
        ...
```

## VERIFY

- Resolved: locators page: locators are the central piece of auto-waiting and retry-ability, and a locator is
  resolved to the element each time it is used, so it finds the up-to-date element after a re-render; actions on a
  locator that matches more than one element throw a strict mode error. Handles page: element handles point to one
  element and are discouraged in favour of locators. Seed: first row by name ascending "Avery Abbot", descending
  "Jonas Lowry", ten rows per page (real run).
- Open: none.
