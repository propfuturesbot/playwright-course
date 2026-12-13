# 30.7 Follow the request: one UI action, from a captured log

- **Type:** demo
- **Code:** `create-customer.spec.ts`, `pw-api.log`, `pw-protocol-click.log`
- **Playwright:** 1.66.0

## What it demonstrates

Reading a real debug log of one click. The test creates a customer on `/customers/new` in a fresh workspace, and
the one action we follow is the click on "Save". `pw-api.log` is the `DEBUG=pw:api` output of a real run: for the
click it shows the call starting, the locator waiting and resolving to `<button type="submit" ...>Save</button>`,
the actionability wait ("waiting for element to be visible, enabled and stable", "element is visible, enabled and
stable"), scrolling into view, "performing click action", waiting for scheduled navigations, and the call
succeeding. `pw-protocol-click.log` is the same click one level lower, `DEBUG=pw:protocol`: the Chrome DevTools
Protocol messages Playwright sends to Chromium (`Runtime.callFunctionOn` running Playwright's own script in the
page to check the element states, `DOM.scrollIntoViewIfNeeded`, `DOM.getContentQuads`, then three
`Input.dispatchMouseEvent`: moved, pressed, released).

## Commands on camera

`python3 course/tools/verify-lesson.py` on the Mac, 2026-12-12: `1 passed` on chromium, then VERIFY PASS (checker and typecheck clean).

```sh
DEBUG=pw:api npx playwright test course/lessons/30-07-follow-the-request-one-ui-action-from-a-captured-log --project=chromium
DEBUG=pw:protocol npx playwright test course/lessons/30-07-follow-the-request-one-ui-action-from-a-captured-log --project=chromium
npx playwright test course/lessons/30-07-follow-the-request-one-ui-action-from-a-captured-log --project=chromium --trace on
npx playwright show-report
```

Real results on 2026-12-12: each run `1 passed` (about 0.8 s). Port 4100 on the build machine was held by a
recording session, so the runs were made in the Linux image `mcr.microsoft.com/playwright:v1.66.0-noble` on a copy
of the repo with its own port 4100. The two log files are those runs, with `--reporter=list`:

- `pw-api.log`: complete (94 lines). Only the session cookie value is replaced by `<redacted>`.
- `pw-protocol-click.log`: lines 161 to 190 of the 228-line protocol log, the click on "Save". Lines longer than
  220 characters are cut and end with `…` (the injected scripts are several kilobytes long); cookie values are
  `<redacted>`. The full log is regenerated with the second command.

The lines of `pw-api.log` for the click:

```text
  pw:api => locator.click started +1ms
  pw:api waiting for getByRole('button', { name: 'Save' }) +0ms
  pw:api   locator resolved to <button type="submit" class="button button-primary">Save</button> +2ms
  pw:api attempting click action +0ms
  pw:api   waiting for element to be visible, enabled and stable +0ms
  pw:api   element is visible, enabled and stable +25ms
  pw:api   scrolling into view if needed +0ms
  pw:api   done scrolling +1ms
  pw:api   performing click action +1ms
  pw:api   click action done +3ms
  pw:api   waiting for scheduled navigations to finish +0ms
  pw:api   navigations have finished +1ms
  pw:api <= locator.click succeeded +0ms
```

The trace and its call log were not opened here. TODO(recording): the same call log in the trace viewer's Log tab
for the click. Re-capture both logs on the Mac before recording so the user agent and paths match the screen.
Lesson checker and `tsc --noEmit`: no problem in this folder.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY, channel name): `pw:protocol` exists in 1.66.0. `node_modules/playwright-core`
  (`lib/coreBundle.js`, `debugLoggerColorMap`) lists the channels `api`, `protocol`, `install`, `download`,
  `browser`, `socks`, `client-certificates`, `error`, `channel`, `server`, `server:channel`, `server:metadata`,
  `recorder`, `extension`; the real run above produced `pw:protocol SEND ►` / `◀ RECV` lines.
- Resolved: `DEBUG=pw:api` is on the Debugging page (research/01, "Verbose API logs").
- Resolved: the hops labelled on screen are only those printed: test call (`pw:api =>`), CDP messages to Chromium
  (`pw:protocol`), the element-state check run in the page (`checkElementStates` with `visible`, `enabled`,
  `stable`, `non-inert` in the `Runtime.callFunctionOn` text) and the mouse events.
- Open: a `pw:channel` log (client to server messages) was also captured (93 lines) but not committed. Whether the
  client and the server run in the same worker process was not read in the microsoft/playwright source; do not
  draw them as separate processes from this log.
