# 26.3 How APIs know who you are: auth schemes

- **Type:** concept
- **Code:** `auth-schemes.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Orderly's two schemes side by side, on a fresh workspace from `POST /api/test/workspaces`. The UI: signing in on
`/login` leaves the `orderly_session` cookie in the browser context, marked HttpOnly, and `page.request` (which
shares the context's cookies) gets `200` from `/api/me` with no header. The API: `GET /api/customers` without a
token is `401`, with `Authorization: Bearer <admin token>` it is `200`. And a valid token is not permission: the
viewer's token creating a customer gets `403`. Orderly's OpenAPI document lists both schemes: `bearerAuth` (HTTP
bearer, "The token returned by login, signup or POST /api/test/workspaces") and `cookieAuth` (`orderly_session`,
"The HttpOnly session cookie set by login and signup").

## Commands on camera

```sh
npx playwright test course/lessons/26-03-how-apis-know-who-you-are-auth-schemes --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
orderly_session httpOnly: true
  ✓  1 [chromium] › …/auth-schemes.spec.ts:5:1 › the UI: a wristband cookie (240ms)
no token: 401
admin token: 200
  ✓  2 [chromium] › …/auth-schemes.spec.ts:24:1 › the API: a ticket on every call (32ms)
viewer creates a customer: 403
  ✓  3 [chromium] › …/auth-schemes.spec.ts:39:1 › a viewer gets 403 Forbidden (30ms)
  3 passed
```

## Deliberate failure

None.

## VERIFY

- Resolved: `/api/openapi.json` `components.securitySchemes` (bearerAuth, cookieAuth) read 2026-12-13.
- Resolved: `POST /api/auth/login` answers with `Set-cookie: orderly_session=...; HttpOnly; SameSite=Lax` and a
  `token` in the body (curl, 2026-12-13); `GET /api/customers` with no credentials: `401`, "Sign in to continue.".
- Resolved: `page.request` shares cookies with the page's context (https://playwright.dev/docs/api-testing).
- Open: nothing.
