# 12.4 The VS Code extension: run, debug, pick locator, record at cursor

- **Type:** demo
- **Code:** `customer-detail.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Running and debugging the Orderly customer tests without leaving VS Code, with the official "Playwright"
extension from Microsoft. On camera: run one test from the green triangle and the Testing sidebar; choose
projects; turn on `Show Browser`; set a breakpoint and use `Debug Test`; click a locator in the code to highlight
it in the browser and edit it live; `Pick locator`; `Record at cursor` on the empty line marked in the first test
to add steps in the middle of it; and `Show Trace Viewer`. The empty line and its comment are there on purpose,
as the place to record into.

## Commands on camera

No terminal commands: everything happens in VS Code. Headless check of the file on 2026-12-10:
`npx playwright test course/lessons/12-04-the-vs-code-extension-run-debug-pick-locator-record-at-cursor` gave
`2 passed`.

Steps to film (TODO(recording) for every screen and for the recorded code):

1. Testing sidebar: run "open a customer from the table" with the green triangle.
2. Playwright sidebar: project checkboxes (only `chromium` is on by default in this repository), `Show Browser` on.
3. Breakpoint on the `expect` line of the first test, right-click the triangle, `Debug Test`.
4. While paused, click `getByRole('heading', { name: 'Avery Abbot' })` in the editor to highlight it.
5. `Pick locator`, then hover the "Orders" tab and read the locator it offers.
6. Cursor on the empty line in the first test, `Record at cursor`, click the "Orders" tab in the browser.
7. Turn on `Show Trace Viewer` and run the second test.

After filming, undo the recorded lines so the committed file stays as it is.

## Deliberate failure

For the inline error with its call log, make this edit and run "the customer tabs" from the triangle (do not
commit it):

- old text: `  ).toHaveAttribute('aria-selected', 'true');`
- new text: `  ).toHaveAttribute('aria-selected', 'false');`

Real output of that edit in the terminal on 2026-12-10, run on a temporary copy (`…` is the copy's path). VS Code
shows the same message inline; TODO(recording) for how it looks there.

```text
    Error: expect(locator).toHaveAttribute(expected) failed

    Locator:  getByRole('tab', { name: 'Files' })
    Expected: "false"
    Received: "true"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveAttribute" getByRole('tab', { name: 'Files' }) with timeout 5000ms
      - waiting for getByRole('tab', { name: 'Files' })
        14 × locator resolved to <button role="tab" class="tab" tabindex="0" type="button" aria-selected="true" id="customer-tab-files" aria-controls="customer-panel-files">Files</button>
           - unexpected value "true"
```

## VERIFY

- Resolved: the feature names (`Show Browser`, `Debug Test`, `Pick locator`, `Record new`, `Record at cursor`,
  `Show Trace Viewer`) are from the VS Code page and the Test generator page (research file, "VS Code" and
  "Test generator"). `Record at cursor` needs a browser opened with `Show Browser`, per the Test generator page.
- Resolved: the Debugging page calls the VS Code debugger the recommended way to debug locally.
- Resolved: names come from the running app: table "Customers", link "Avery Abbot", heading "Avery Abbot",
  tablist "Customer sections" with tabs "Overview", "Orders", "Files". The selected tab carries
  `aria-selected="true"` (real run of the second test passed).
- Open: the extension version and its exact sidebar labels on the filming machine. TODO(recording).
- Open: the "Fix with AI" sparkle (Copilot) on the VS Code page is not shown; it needs a Copilot account.
