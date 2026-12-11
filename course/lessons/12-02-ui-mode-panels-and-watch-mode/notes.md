# 12.2 UI mode: panels and watch mode

- **Type:** demo
- **Code:** `customers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The Orderly customers spec in UI mode: four tests in one `test.describe`, two of them tagged (`@smoke`,
`@filters`) so the tag filter has something to find. On camera: filter by text, by `@tag`, by status and by
project; run one test; walk the timeline and the Actions list with Before and After; pop out the DOM snapshot;
Pick locator; the Source, Call, Log, Errors, Console, Network and Attachments tabs. Then the eye icon on "search
narrows the table" (watch mode), and an edit to its locator in the editor so the test re-runs by itself.

## Commands on camera

```sh
npx playwright test course/lessons/12-02-ui-mode-panels-and-watch-mode --ui
```

- Headless check of the same file on 2026-12-10: `npx playwright test course/lessons/12-02-ui-mode-panels-and-watch-mode`
  gave `4 passed`.
- UI mode is interactive and was not run here. TODO(recording): every UI mode screen.

Watch-mode edit to make on camera (then undo it), in "search narrows the table":

- old text: `      table.getByRole('link', { name: 'Imani Abbot' }),`
- new text: `      table.getByRole('link', { name: 'Glenn Abbot' }),`

"Glenn Abbot" is also in the 5 results for "Abbot", so the re-run stays green. To show a red re-run instead, use
`'Avery Calloway'` (not in the results): TODO(recording) for its output.

## Deliberate failure

None.

## VERIFY

- Resolved: tags use the details object `{ tag: '@smoke' }`, as on the annotations page (research file,
  "Annotations"). The list reporter shows them after the title: `Customers › lists ten of sixty @smoke`.
- Resolved: labels and numbers come from the running app on 2026-12-10: status "Lead" gives
  "Showing 1 to 10 of 12 customers", "Next" goes to "Page 2 of 6".
- Resolved: the security note for `--ui-host` and `--ui-port` is on the UI Mode page ("with your traces,
  passwords and secrets, is accessible to anyone who can reach this address and port"); mentioned only, not shown.
- Open: the setup-project question (interview question 3): this repository has no setup project yet, so the
  "run setup tests first in UI mode" behaviour is only stated from the UI Mode page, not shown.
- Open: how UI mode lists the `default: false` projects (`firefox`, `webkit`, `external`) in its project filter.
  TODO(recording).
