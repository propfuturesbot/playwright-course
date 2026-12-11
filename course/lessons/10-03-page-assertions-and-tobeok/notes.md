# 10.3 Page assertions and `toBeOK`

- **Type:** demo
- **Code:** `page-assertions.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Assertions on the page itself and on an API response. After signing in through the form, `toHaveURL` with a full
string and with a regular expression, and `toHaveTitle`, prove where the browser landed. A guest who opens
`/customers` is redirected to `/login?next=%2Fcustomers`, checked with `toHaveURL`. Last, `page.request.get()` on
Orderly's health endpoint and `await expect(response).toBeOK()`, which checks the status is in the 200 to 299
range.

## Commands on camera

```sh
npx playwright test page-assertions.spec.ts
npx playwright test page-assertions.spec.ts --ui
```

Real result of the first command on 2026-12-10: `3 passed`. The `--ui` run is interactive and was not run here.

## Deliberate failure

The tempting one-shot check. Edit `page-assertions.spec.ts` (do not commit it), then run
`npx playwright test page-assertions.spec.ts -g "lands on" --repeat-each=5`:

- old text: `  await expect(page).toHaveURL('http://localhost:4100/dashboard');`
- new text: `  expect(page.url()).toBe('http://localhost:4100/dashboard');`

Real result on 2026-12-10, on a temporary copy (`…` is the copy's path): `5 failed`, each in about 250 ms. The
click on "Sign in" returns before the app has moved to `/dashboard`, and `page.url()` is read once, at that
moment. First failure:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:4100/dashboard"
    Received: "http://localhost:4100/login"

       7 |   await page.getByRole('button', { name: 'Sign in' }).click();
       8 |
    >  9 |   expect(page.url()).toBe('http://localhost:4100/dashboard');
         |                      ^
      10 |   await expect(page).toHaveURL(/\/dashboard$/);
```

Note what is missing compared with a web-first failure: no `Timeout:` line and no call log, because nothing was
retried.

## VERIFY

- Resolved: `toHaveURL`, `toHaveTitle` (string or RegExp) are on the `PageAssertions` API page and `toBeOK`
  ("Ensures the response status code is within 200..299 range") on the `APIResponseAssertions` page, with the
  `page.request.get(...)` example, read on 2026-12-10.
- Resolved: the redirect target is the real one: the app's route guard sends a guest to
  `/login?next=<encoded path>` (`app/web/src/auth.tsx`), and the run confirmed
  `http://localhost:4100/login?next=%2Fcustomers`. Titles "Dashboard · Orderly" and "Sign in · Orderly" are from
  the running app.
- Resolved: `GET /api/health` needs no sign-in and answers `{"status":"ok","version":"0.1.0"}`.
- Open: the outline's analogy says comparing `page.url()` "races the redirect". In five real runs it lost the race
  every time; it is not flaky here, it is simply wrong.
