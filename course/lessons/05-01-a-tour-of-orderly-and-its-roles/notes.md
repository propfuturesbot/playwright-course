# 5.1 A tour of Orderly and its roles

- **Type:** demo
- **Code:** `tour.spec.ts`, `roles.spec.ts`, `app/README.md`
- **Playwright:** 1.66.0

## What it demonstrates

A walk round the back office as a user, then the same walk as a tester. `tour.spec.ts` signs in as the demo admin
and visits the four rooms of the tour, `/dashboard`, `/customers`, `/orders/new` and `/tasks`, checking each
page's heading and title. `roles.spec.ts` shows who holds which keys, each role in its own fresh workspace: the
viewer's Account menu says "Role: viewer" and saving a new customer shows "You do not have permission to do
that." (the API answered 403); the manager can save a customer but gets 403 when deleting one; the admin can
create and delete.

## Commands on camera

```sh
cd app
npm start
npx playwright test course/lessons/05-01-a-tour-of-orderly-and-its-roles
```

`npm start` real output on 2026-12-12 (started on port 4188 because lesson runs held 4100; on camera it says
4100):

```text
Orderly is running at http://localhost:4188
API docs: http://localhost:4188/api/docs
Test API and switches: on
```

The lesson tests, real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › …/tour.spec.ts:11:1 › walk round the back office (255ms)
  ✓  3 [chromium] › …/roles.spec.ts:45:1 › admin can do everything (331ms)
  ✓  4 [chromium] › …/roles.spec.ts:27:1 › manager can create, not delete (366ms)
  ✓  2 [chromium] › …/roles.spec.ts:13:1 › viewer can only read (370ms)

  4 passed (1.7s)

VERIFY PASS
```

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY "page names and role permissions from the built app"): from the running app on
  2026-12-12. Main navigation links Dashboard, Customers, Orders, Tasks, Playground; level-1 headings
  "Dashboard", "Customers", "New order", "Tasks"; titles "<Page> · Orderly". The UI looks the same for all three
  roles (the "New customer" link shows for the viewer too); the Account menu shows the role ("Role: viewer",
  "Role: manager", "Role: admin"), and the difference shows when an action is refused: a viewer's save answered
  `403 {"error":{"code":"forbidden","message":"Your role does not allow this action."}}` and the form showed the
  alert "You do not have permission to do that."
- Resolved: permissions (app/README.md, app/server/CONTRACT-NOTES.md): viewer reads only, manager can create and
  edit but not delete customers, admin can do everything. `cus_060` has no open orders, so the manager's 403 is
  about the role, not about orders (a bulk delete of it as admin succeeded on 2026-12-12).
- Open: the outline's tour mentions "products"; the back office has no products page (products are in the
  public store at `/shop`). Show `/shop` or drop products from the narration.
- Open: the outline's "one page that looks different for admin, manager and viewer": the closest real one is
  `/tasks`, where admin and manager see each card's assignee (for example "Riley Manager") and the viewer does
  not (`app/web/src/pages/Tasks.tsx` loads the user list only when the role is not viewer). Not tested here;
  check it in the browser as each role before narrating it. The tests show the Account menu text and the
  refused actions instead.
- Resolved: `npx eslint course/lessons/05-01-a-tour-of-orderly-and-its-roles` is clean.
- TODO(recording): the tour in Chrome as each role, DevTools Network on the viewer's 403, the app folder in the IDE.
