# Debugging session 28: The second save that was refused

## The situation

The test should show that one user can save the same customer twice in a row, each time sending the version it
holds in `If-Match`, and that both saves are accepted. The first save passes. The second save is refused on every
run, and the author thinks Orderly's lost-update protection is too strict.

## Your task

Decide whether the server or the test is wrong, and fix the test. Run against a local Orderly:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4254 npx playwright test -c course/production/activities 28-serious-api-testing/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// One user saves the same customer twice, each time with the
// version it holds. Both saves should be accepted.
test('two saves in a row, each with its version', async ({ request }) => {
  const workspace = await request.post('/api/test/workspaces');
  const { users } = await workspace.json();
  const auth = { Authorization: `Bearer ${users.admin.token}` };

  const read = await request.get('/api/customers/cus_002', { headers: auth });
  const etag = read.headers()['etag'];

  const first = await request.put('/api/customers/cus_002', {
    headers: { ...auth, 'If-Match': etag },
    data: { tier: 'gold' },
  });
  await expect(first).toBeOK();

  const second = await request.put('/api/customers/cus_002', {
    headers: { ...auth, 'If-Match': etag },
    data: { tier: 'platinum' },
  });
  await expect(second).toBeOK();
  expect((await second.json()).tier).toBe('platinum');
});
```

## Hints

1. Read the status and the error code of the refused save. What does the server think happened?
2. Look at the `If-Match` header the second save sends. Which version of the customer does it name?
3. After a successful save, where does the server tell you the customer's new version?

## Questions

1. Is Orderly too strict here? What would happen without this check if two people edited the same customer?
2. What does the lesson's test assert after the 412, and why is that step important?
3. Why does the test create its own workspace instead of using the default one?

## Solution

```ts
  await expect(first).toBeOK();
  // The answer carries the new version: send that one next.
  const newEtag = first.headers()['etag'];

  const second = await request.put('/api/customers/cus_002', {
    headers: { ...auth, 'If-Match': newEtag },
    data: { tier: 'platinum' },
  });
```

Each save changes the customer's version. `GET` and `PUT` both send `ETag: "<version>"`: the read gave `"1"`, and
the first save's answer carries the new ETag, `"2"`. The broken test sent the stale `"1"` again, so the server
treated it as someone saving over a change they had not seen and refused it with 412 `precondition_failed`
(Lecture 28.3). The fix sends the version from the latest answer.

## Answers to the questions

1. No; the server behaves as designed. Without the check, the second save would silently overwrite the first: a
   lost update. A stale `If-Match` is refused with 412 and the message "This customer was changed by someone else.
   Reload and try again." (Lecture 28.3).
2. A final read proves the first save was not overwritten (the tier is still `gold`). Without it, the test proves
   only that the server said no, not that the data is safe (Lecture 28.3).
3. A fresh workspace from `POST /api/test/workspaces` holds the same seeded data and no other test can touch it, so
   the versions start at `"1"` on every run, also with `--repeat-each` and parallel workers (Lecture 28.6;
   app/README.md "Test endpoints").

## Verified runs

2026-12-13, Playwright 1.66.0, Orderly on port 4254 (in-memory database, seed date 2026-01-15). The token in the
log is replaced by `<token>` here.

Broken:

```text
    Error: expect(response).toBeOK() failed
    Call log:
    → PUT http://localhost:4254/api/customers/cus_002
      ...
      Authorization: Bearer <token>
      If-Match: "1"
      content-type: application/json
    ← 412 Precondition Failed
    ...
    Response text:
    {"error":{"code":"precondition_failed","message":"This customer was changed by someone else. Reload and try again."}}

  1 failed
```

Fixed, `--repeat-each=3`:

```text
  3 passed (1.2s)
```
