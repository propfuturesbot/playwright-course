# 31.3 Anatomy of a trace

- **Type:** demo
- **Code:** `order-trace.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A trace with something in every panel. The test places an Orderly order in a fresh workspace in two `test.step`s:
the first try runs with Orderly's fault switch on (`orderly.fail = 500` in localStorage, set with
`page.localStorage.setItem`), so `POST /api/orders` answers 500 and the form shows the alert; the second try,
with the switch removed, places order ORD-1041. The file records a trace on every run (`test.use({ trace: 'on' })`,
commented as lecture-only), so the lecture walks the viewer panel by panel: the actions with the two named steps,
Before/Action/After snapshots, Source, Call, Log, Console (Chromium's "Failed to load resource" line), Network with
the 500 and then the 201, Errors, Attachments and Metadata, and double-clicking an action to filter Console and
Network to its time.

## Commands on camera

```sh
npx playwright test course/lessons/31-03-anatomy-of-a-trace --project=chromium
npx playwright show-report
```

Real result through `course/tools/verify-lesson.py` on 2026-12-12 (fresh Orderly on port 4100):

`Running 1 test using 1 worker`, `1 passed (1.2s)`, VERIFY PASS.

What the trace holds, read the same day from a run against a scratch Orderly on another port with
`npx playwright trace open <trace.zip>` and its `actions`, `requests`, `console` and `summary` subcommands (the
viewer itself was not opened here):

```text
   16. 0:00.272  first try: the API answers 500                              95ms
   17. 0:00.273    Click                                                     33ms
                   getByRole('button', { name: 'Place order' })
   18. 0:00.307    Click                                                     29ms
                   getByRole('dialog', { name: 'Place order?' }).getByRole('button', { name: 'Place order' })
   19. 0:00.336    Expect "toHaveText"                                       31ms
                   getByRole('alert')
   20. 0:00.367  second try: the save works                                  96ms
   ...
   11. 0:00.333  POST     500      orders                                               2ms      403
   12. 0:00.433  POST     201      orders                                               3ms      785
   ...
  0:00.346  [browser]  error    Failed to load resource: the server responded with a status of 500 (Internal Server Error)  orders:0
  ...
  Actions:      28 total (28 passed, 0 failed)
  Network:      13 requests (12 successful, 1 errors)
```

TODO(recording): the trace viewer, panel by panel, with the After snapshot inspected with DevTools.

## Deliberate failure

None. The failed API call is part of the passing test on purpose: a 500 in Network does not fail a test by itself.

## VERIFY

- Resolved: the panel list (Actions, Screenshots film strip, Before/Action/After snapshots, Source, Call, Log,
  Errors, Console, Network, Metadata, Attachments) and "Double click on an action from your test in the actions
  sidebar" to filter, read on https://playwright.dev/docs/trace-viewer on 2026-12-12.
- Resolved: the alert text "Forced failure: the x-orderly-fail header asked for status 500." and the toast
  "Order ORD-1041 placed" come from the running app; `orderly.fail` is the documented fault switch (app/README.md).
  `page.localStorage.setItem` / `removeItem` are in the 1.66.0 types (`WebStorage`, release notes 1.61).
- Open (outline VERIFY): the "Display Aria" mode and `snapshots: { dom, aria, screen }` are documented on
  https://playwright.dev/docs/api/class-testoptions (the `aria` sub-option "Capture aria snapshot of the page on
  every action"), but the trace-viewer guide page does not mention an aria view, and the 1.66 "Blink" mode is not on
  that page either. Both must be seen in the real 1.66 viewer before they are named on camera.
- Open: the trace CLI output above is evidence of what the trace contains, not of how the viewer shows it.
