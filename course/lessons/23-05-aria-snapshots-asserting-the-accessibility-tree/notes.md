# 23.5 Aria snapshots: asserting the accessibility tree

- **Type:** demo
- **Code:** `customer-form.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`toMatchAriaSnapshot` on Orderly's customer form (`/customers/new`) with a partial YAML template: roles, names and
`[required]` / `[checked]` attributes, a `radiogroup` with only one of its children, and a link with its `/url`.
The plain text nodes and several fields are left out: a template is a constraint, not a dump. A second test on
`/customers` uses a regex name for the row-count paragraph.

## Commands on camera

```sh
npx playwright test customer-form.spec.ts
npx playwright codegen http://localhost:4100/customers/new
```

Real result on 2026-12-12 (verify-lesson, chromium): `2 passed (1.8s)`. VERIFY PASS. Codegen "Assert snapshot" needs
a person: TODO(recording).

## Deliberate failure

Case matters. In the first test (do not commit):

- old text: `    - button "Save"`
- new text: `    - button "save"`

Real output on 2026-12-12 (first lines):

```text
    Error: expect(locator).toMatchAriaSnapshot(expected) failed

    Locator: getByRole('form', { name: 'Customer' })
    Timeout: 5000ms
    - Expected  -  9
    + Received  + 32
```

The diff then lists the whole received form tree, including `+   - button "Save"`.

## VERIFY

- Resolved: template syntax, partial matching, regex names, `/url` (research, Aria snapshots).
- Resolved: the form tree from the real page: form "Customer", textbox "Name" [required], textbox "Email"
  [required], combobox "Country" [required], radiogroup "Status" with radio "Active" [checked], switch
  "Newsletter", button "Save", link "Cancel" to `/customers`; paragraph "Showing 1 to 10 of 60 customers".
- Resolved: `[required]` appears in 1.66.0 snapshots (real run).
- Note: inside a JavaScript template literal the regex is written `\\d+`; the template the matcher reads is `\d+`.
- Open: order sensitivity is narrated, not run; run a swapped-order failure before filming if it is shown.
