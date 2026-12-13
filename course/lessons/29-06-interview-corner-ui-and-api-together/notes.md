# 29.6 Interview corner: UI and API together

- **Type:** interview
- **Code:** `hybrid.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One hybrid test that holds the answers of this section. It seeds by API (a fresh workspace and the customer
"Robin Vale" through `request`), logs in by API (`signIn` posts to `/api/auth/login` with `page.request`, which
shares its cookies with the page, so the browser is signed in without the login form), acts in the UI (opens the
customer's edit page, fills Company, clicks Save and waits for the "Customer saved" toast) and verifies by API
(`page.request.get` reads the stored customer and expects the new company). The slow, click-heavy part of the
test is only the part that needs a browser.

This spec has no GraphQL code; the outline's GraphQL question is answered in words. Orderly's GraphQL endpoint
(`POST /api/graphql`, added 2026-12-13) is tested in 28.7 and mocked by operation in 29.4.

## Commands on camera

```sh
npx playwright test course/lessons/29-06-interview-corner-ui-and-api-together --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, the shared Orderly on port 4100, a fresh workspace):

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/hybrid.spec.ts:6:1 › an API-seeded customer is edited in the UI (281ms)

  1 passed (655ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: `request` and `page.request`, and that `page.request` shares cookies with the page:
  https://playwright.dev/docs/api-testing (research/01, API testing); the same pattern runs in 29.1 (seed by
  API) and 29.2 (act in the UI, assert by API).
- Resolved: Orderly facts from 29.1 and 29.2: `POST /api/test/workspaces`, `POST /api/customers` with `name` and
  `email` and the admin's Bearer token, `GET /api/customers/:id`; the edit page has the textbox "Company" and the
  button "Save", and the toast "Customer saved" sits in a `role="status"` region.
- Resolved: the real run above (one test, passed).
- Open: nothing for this spec. No GraphQL code is shown here; 28.7 and 29.4 have it.
