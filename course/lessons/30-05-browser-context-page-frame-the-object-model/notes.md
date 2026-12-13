# 30.5 Browser, context, page, frame: the object model

- **Type:** demo
- **Code:** `object-model.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The four nested objects. The first test takes the worker's shared `browser` fixture and opens two browser contexts
in it, each with its own page: one signs in as the admin of a fresh workspace, the other as its viewer, and the
Account menu shows "Role: admin" in one and "Role: viewer" in the other. Each context has its own session cookie,
and both report the same `browser()`. The second test uses the `page` fixture (a fresh context and page for this
test) on `/playground/frames` and prints `page.frames()`: the main frame first, then the payment, outer, frame in a
shadow root, and the inner frame inside the outer one.

## Commands on camera

`python3 course/tools/verify-lesson.py` on the Mac, 2026-12-12: `2 passed` on chromium, then VERIFY PASS (checker and typecheck clean).

```sh
npx playwright test course/lessons/30-05-browser-context-page-frame-the-object-model --project=chromium --trace on
npx playwright show-report
```

Real result on 2026-12-12 (without `--trace on`, `--reporter=list`). Port 4100 on the build machine was held by a
recording session, so the run was made in the Linux image `mcr.microsoft.com/playwright:v1.66.0-noble` on a copy
of the repo with its own port 4100 (paths shortened):

```text
Running 2 tests using 2 workers

[
  'http://localhost:4100/playground/frames',
  'http://localhost:4100/frames/payment.html',
  'http://localhost:4100/frames/outer.html',
  'http://localhost:4100/frames/shadow-frame.html',
  'http://localhost:4100/frames/inner.html'
]
  ✓  1 [chromium] › object-model.spec.ts:39:1 › frames live inside a page (188ms)
  ✓  2 [chromium] › object-model.spec.ts:12:1 › one browser, two contexts, two users (371ms)

  2 passed (1.1s)
```

Lesson checker and `tsc --noEmit`: no problem in this folder. The trace and the two windows were not opened here.
TODO(recording): two Chrome windows (headed, or two `codegen` windows) signed in as admin and viewer, DevTools
Application panel with each window's `orderly_session` cookie, and the trace of the first test showing two pages.

## Deliberate failure

None.

## VERIFY

- Resolved: `browser.newContext()`, `context.newPage()`, `context.cookies()`, `context.browser()`,
  `context.close()`, `page.frames()` and `page.mainFrame()` are in the API class list of research/01 and on the
  isolation, pages and frames pages. Isolation by context, not by browser: research/01 "Isolation (browser
  contexts)".
- Resolved: in the test runner, a context made with `browser.newContext()` got the config's `baseURL` (the relative
  `/api/auth/login` in `signIn` and `goto('/customers')` worked in the real run).
- Resolved: the Account menu button "Account" and the text "Role: <role>" come from `app/web/src/components/
  Shell.tsx`; the frame titles and URLs from `Frames.tsx` and the printed list above.
- Open: `page.frames()` order beyond the main frame comes from this run; do not promise an order on camera.
