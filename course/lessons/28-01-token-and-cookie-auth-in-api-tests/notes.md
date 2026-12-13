# 28.1 Token and cookie auth in API tests

- **Type:** demo
- **Code:** `role-fixtures.ts`, `roles.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`role-fixtures.ts` builds a fresh workspace and an `asRole(role)` fixture that makes one request context per role
with `playwright.request.newContext({ baseURL, extraHTTPHeaders })`, each carrying that role's bearer token, and
disposes them after `use`. `roles.spec.ts` sends the same two requests as each role, one test title per role:
create a customer (admin 201, manager 201, viewer 403) and delete one (admin 200, manager 403, viewer 403). The
cookie variant logs in through `POST /api/auth/login` in one context, takes its `storageState()` and starts a
second context from that state, which is signed in as the viewer. `httpCredentials` is named as the option for
HTTP Basic auth only; Orderly has none.

## Commands on camera

```sh
npx playwright test roles.spec.ts
npx playwright test roles.spec.ts --ui
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `4 passed (814ms)`, VERIFY PASS; titles `admin: create 201, delete 200`,
`manager: create 201, delete 403`, `viewer: create 403, delete 403`, `the cookie way: log in once, reuse the state`.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): Orderly answers 403 `forbidden` ("Your role does not allow this action.") to a viewer
  create and to a manager delete (real calls, 2026-12-12; app/server/CONTRACT-NOTES.md "Roles").
- Resolved: https://playwright.dev/docs/api/class-apirequest: `newContext` options include `baseURL`,
  `extraHTTPHeaders`, `httpCredentials`, `storageState`; https://playwright.dev/docs/api-testing via research/01:
  storage state "is interchangeable between `BrowserContext` and `APIRequestContext`".
- Resolved: `apiRequestContext.storageState()` returns the state when no `path` is given (1.66.0 types), and
  `newContext({ storageState })` takes an object.
- Open: the three browser windows (admin, manager, viewer) are recorded by a person.
