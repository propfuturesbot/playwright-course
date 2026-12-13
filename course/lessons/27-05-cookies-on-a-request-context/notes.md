# 27.5 Cookies on a request context

- **Type:** demo
- **Code:** `cookies.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`POST /api/auth/login` through the `request` fixture sets Orderly's `orderly_session` cookie in that context.
`request.cookies()` reads it and the test asserts its flags (HttpOnly, SameSite Lax, path `/`, not Secure over
http). `clearCookies({ name })` tears it up and the next `GET /api/me` is 401. `addCookies()` with the same value
and a `url` puts it back and the call is 200 again: three statuses, 200, 401, 200.

## Commands on camera

```sh
npx playwright test cookies.spec.ts
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `1 passed (697ms)`, VERIFY PASS (statuses 200, 401, 200).

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/api/class-apirequestcontext (2026-12-12): `addCookies`, `cookies`,
  `clearCookies` are listed, "Added in: v1.64"; `clearCookies` takes a `name` filter; a cookie needs "Either `url`
  or both `domain` and `path`" (1.66.0 types).
- Resolved (outline VERIFY): release notes, Version 1.66: "Cookies added with a `url` now use the RFC 6265 default
  path, without its final slash." Our `url` is the base address with path `/`, whose default path is `/`; the
  run confirms the restored cookie works. 1.65: "Cookie matching now follows RFC 6265."
- Resolved: Orderly's cookie is `HttpOnly; SameSite=Lax; Path=/`, `Secure` only over https
  (app/server/CONTRACT-NOTES.md; real `Set-Cookie` header on 2026-12-12).
- Open: the DevTools Network and Application panels are recorded by a person.
