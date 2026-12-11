# 10.5 Soft assertions and custom messages

- **Type:** demo
- **Code:** `customer-details.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

After editing customer `cus_021` (phone, company, tier, status, notes) in a fresh workspace, five `expect.soft`
checks look at the Overview panel of the customer detail page. Each check has a custom message as the second
argument of `expect`, such as `'company should be saved'`. A failed soft check is recorded and the test goes on,
so one run reports every wrong field. `expect(test.info().errors).toHaveLength(0)` then stops the test before the
next step if any soft check failed. The first `expect` shows a message on a normal (hard) assertion too.

## Commands on camera

```sh
npx playwright test customer-details.spec.ts
npx playwright show-report
```

Real result of the first command on 2026-12-10: `1 passed`. The report was not opened here (it needs a person at
the browser); this repository's reporter setting is `open: 'never'`.

## Deliberate failure

Two wrong values in one run. Edit `customer-details.spec.ts` (do not commit it):

- old text:

  ```ts
      .toContainText('Harbour Lights Ltd');
    await expect
      .soft(details, 'tier should be saved')
      .toContainText('Gold');
  ```

- new text:

  ```ts
      .toContainText('Harbour Lights Limited');
    await expect
      .soft(details, 'tier should be saved')
      .toContainText('Platinum');
  ```

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path). The run took 10.3 s: two soft checks
waited 5 s each, and the run reported both, then stopped at the `errors` check:

```text
    Error: company should be saved

    expect(locator).toContainText(expected) failed

    Locator: getByRole('tabpanel', { name: 'Overview' })
    Expected substring: "Harbour Lights Limited"
    Received string:    "Emailavery.ingram@example.test  Copy emailCopy the email address to the clipboardPhone+44 20 7946 0000CompanyHarbour Lights LtdCountryIndiaStatusLeadTierGoldNewsletterNot subscribedCreatedNov 16, 2025UpdatedDec 11, 2026NotesCall after 2 pm."
    Timeout: 5000ms
```

then `Error: tier should be saved` with `Expected substring: "Platinum"`, then:

```text
    Error: expect(received).toHaveLength(expected)

    Expected length: 0
    Received length: 2
```

The "Updated" date in the received text is the day of the run, so it changes.

## VERIFY

- Resolved: `expect.soft`, `expect(test.info().errors).toHaveLength(0)`, the message as the second argument and
  `expect.soft(value, 'message')` are from the assertions page (research file, "Assertions"; page re-read on
  2026-12-10).
- Resolved: the test changes data, so it creates its own workspace with `createWorkspace` and signs in to it.
- Resolved: labels from the running app: edit form "Customer" with textboxes "Phone", "Company", "Notes",
  combobox "Tier", radio "Lead", button "Save"; toast "Customer saved" in `status "Notifications"`; tabpanel
  "Overview" and tab "Orders" on the detail page. `cus_021` is Avery Ingram, a customer with no orders.
- Open: the failure text is long because the check reads the whole panel. That is real output; on camera, zoom on
  the `Error:` line with the custom message and on "CompanyHarbour Lights Ltd" inside the received text.
- Open: how the HTML report lists the two soft failures and the messages. TODO(recording).
