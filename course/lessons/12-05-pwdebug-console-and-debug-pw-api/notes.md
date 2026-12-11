# 12.5 `PWDEBUG=console` and `DEBUG=pw:api`

- **Type:** demo
- **Code:** `customers-search.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two environment variables, no change to the test. `PWDEBUG=console` runs the test in debug mode with a `playwright`
object in the browser's DevTools console, so you can try `playwright.locator(...)`, `playwright.inspect(...)` and
`playwright.selector($0)` on the customers page. `DEBUG=pw:api` prints Playwright's own log of every API call:
what it waited for, what the locator resolved to and how long each step took, which is what you want on a machine
with no display.

## Commands on camera

macOS and Linux (Bash):

```sh
PWDEBUG=console npx playwright test customers-search.spec.ts
DEBUG=pw:api npx playwright test customers-search.spec.ts
```

Windows (PowerShell), from the tabs on the Debugging page:

```powershell
$env:PWDEBUG="console"
npx playwright test customers-search.spec.ts
$env:DEBUG="pw:api"
npx playwright test customers-search.spec.ts
```

Real run of the `DEBUG=pw:api` command on 2026-12-10 (macOS, `1 passed`). Middle part, from `page.goto` to the
assertion; local paths removed:

```text
  pw:api => page.goto started +0ms
  pw:api navigating to "http://localhost:4100/customers", waiting until "load" +0ms
  pw:api   "commit" event fired +4ms
  pw:api   navigated to "http://localhost:4100/customers" +0ms
  pw:api   navigated to "http://localhost:4100/customers" +21ms
  pw:api   "domcontentloaded" event fired +0ms
  pw:api   "load" event fired +0ms
  pw:api <= page.goto succeeded +0ms
  pw:api => locator.fill started +1ms
  pw:api waiting for getByLabel('Search customers') +1ms
  pw:api   locator resolved to <input value="" type="search" id="customer-search" placeholder="Name, email or company"/> +17ms
  pw:api   fill("Calloway") +2ms
  pw:api attempting fill action +0ms
  pw:api   waiting for element to be visible, enabled and editable +0ms
  pw:api <= locator.fill succeeded +8ms
  pw:api => Expect "toBeVisible" started +2ms
  pw:api Expect "toBeVisible" getByRole('table', { name: 'Customers' }).getByRole('link', { name: 'Avery Calloway' }) with timeout 5000ms +0ms
  pw:api waiting for getByRole('table', { name: 'Customers' }).getByRole('link', { name: 'Avery Calloway' }) +1ms
  pw:api <= Expect "toBeVisible" succeeded +3ms
```

The same log starts with `browserType.launch`, `browser.newContext` and `browserContext.newPage`, then the
sign-in request of the course helper with every request and response header. Those headers include the
`set-cookie: orderly_session=...` value. Say so on camera: an API log can hold session cookies and tokens, so do
not paste it into a public issue or chat without removing them. (The value is left out here on purpose.)

The `PWDEBUG=console` command opens a headed browser and waits; it was not run here. TODO(recording): the DevTools
console session with `playwright.locator`, `playwright.inspect` and `playwright.selector`, typed on camera and
captured from the real console.

## Deliberate failure

None.

## VERIFY

- Resolved: the PowerShell (and Batch) forms are on the Debugging page's tabs, read on 2026-12-10:
  `$env:PWDEBUG="console"` and `$env:DEBUG="pw:api"`, each followed by `npx playwright test`.
- Resolved: the console helpers `playwright.$`, `playwright.$$`, `playwright.inspect`, `playwright.locator`,
  `playwright.selector` are from the Debugging page (research file, "Debugging Tests").
- Open: the Debugging page says to set a breakpoint with `page.pause()` before running with `PWDEBUG=console`, so
  that the browser stays open. The committed spec has no pause (it must never be committed). On camera, add
  `  await page.pause();` as the first line after `page.goto(...)` and remove it afterwards; see 12.3 for the
  same edit and its lint warning.
- Open: the user agent in the log reads `Windows NT 10.0` on a Mac: it comes from the `Desktop Chrome` device
  descriptor in the config, not from the machine. Mention it only if a learner would be confused by it.
- Open: the outline wants "the log of a click that waited". This test has a `fill`, whose log shows the same
  waiting lines (`waiting for element to be visible, enabled and editable`). No click waited in this run.
