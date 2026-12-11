# 11.1 Multiple pages and popups: the new-tab invoice

- **Type:** demo
- **Code:** `new-tabs.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Catching a page that opens in a new tab or window and keeping on testing in it. The order page's "Open invoice"
link has `target="_blank"`: the test starts `context.waitForEvent('page')` before the click, awaits it after, and
then asserts in the new tab (title and the `invoice-total` test id) and in the first tab, which is still usable,
with `context.pages()` holding both. The Playground "Tabs and popups" page gives the `popup` event:
`page.waitForEvent('popup')` for the help window opened with `window.open`, and a sign-in-style popup that sends a
value back to the first page and closes itself.

## Commands on camera

```sh
npx playwright test new-tabs.spec.ts
npx playwright test new-tabs.spec.ts --ui
```

Real result of the first command on 2026-12-10: `3 passed`. The `--ui` run is interactive and was not run here.

## Deliberate failure

The `page` variable still points at the first tab. Edit `new-tabs.spec.ts` (do not commit it), then run
`npx playwright test new-tabs.spec.ts -g "opens in a new tab"`:

- old text: `  await expect(invoice).toHaveTitle('Invoice ORD-1022 · Orderly');`
- new text: `  await expect(page).toHaveTitle('Invoice ORD-1022 · Orderly');`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path):

```text
    Error: expect(page).toHaveTitle(expected) failed

    Expected: "Invoice ORD-1022 · Orderly"
    Received: "Order ORD-1022 · Orderly"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveTitle" with timeout 5000ms
        14 × locator resolved to <html lang="en">…</html>
           - unexpected value "Order ORD-1022 · Orderly"
```

## VERIFY

- Resolved: the patterns are from the Pages page (`context.waitForEvent('page')`, "Note no await", `popup` fires
  in addition to the context's `page` event and only for popups of that page) and the Page API page
  (`page.on('popup')`), read on 2026-12-10. `browserContext.pages()` "Returns all open pages in the context"
  (BrowserContext API page).
- Resolved: names from the running app: link "Open invoice" (`href` `/api/orders/ord_022/invoice`,
  `target="_blank"`), invoice title "Invoice ORD-1022 · Orderly" and test id `invoice-total` with `$258.00`;
  Playground buttons "Open help window" and "Connect Ledgerline"; popup pages with heading "Orderly help",
  textbox "Account name" and button "Allow access"; result text "Connected as north-shop with code-north-shop".
- Open: the order of "start waiting, then click" was also tried the wrong way round (click first, then
  `context.waitForEvent('page')`) with `--repeat-each=10`: `10 passed` on this machine, because the new tab's event
  arrives after the click returns. The docs' order is still the one to teach: it does not depend on that timing.
  Do not present the wrong order as a failure on camera.
