# 34.6 The API suite

- **Type:** demo
- **Code:** `api.spec.ts`, `clients.ts`, `shapes.ts`, `api-expect.ts`, `api.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

API tests that check bodies and errors, not only status codes. `clients.ts` has one thin resource client per
API (customers, orders) that sends the bearer token. `shapes.ts` describes a customer and a page of customers
with asymmetric matchers (`expect.any`, `expect.stringMatching`), so a wrong type or a missing field fails.
`api-expect.ts` adds one custom matcher, `toHaveErrorCode(status, code)`. The tests cover create (201, body shape,
`Location`), validation (422 naming the field), duplicate email (409), a stale update (412 with `If-Match`),
paging, the server-computed order total and an illegal status move (409). `api.config.ts` runs the file as its
own `api` project, with no browser.

## Commands on camera

```sh
npx playwright test -c course/lessons/34-06-the-api-suite/api.config.ts --project=api
```

Real result of the command above on 2026-12-12 (fresh Orderly, `…` is the lesson path):

```text
Running 7 tests using 1 worker
  ✓  1 [api] › …/api.spec.ts:18:3 › customers API › create returns the customer and its address @smoke (55ms)
  ✓  2 [api] › …/api.spec.ts:35:3 › customers API › a bad email is a 422 that names the field (33ms)
  ✓  3 [api] › …/api.spec.ts:47:3 › customers API › a duplicate email is a 409 (30ms)
  ✓  4 [api] › …/api.spec.ts:55:3 › customers API › a stale update is refused with 412 (34ms)
  ✓  5 [api] › …/api.spec.ts:68:3 › customers API › the list is paged @smoke (30ms)
  ✓  6 [api] › …/api.spec.ts:97:3 › orders API › the server computes the total (28ms)
  ✓  7 [api] › …/api.spec.ts:113:3 › orders API › an illegal status move is a 409 (28ms)
  7 passed (829ms)
```

The same file under the repo config, real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium, fresh Orderly, `…` is the lesson
path), then `VERIFY PASS`:

```text
$ npx playwright test course/lessons/34-06-the-api-suite --project=chromium --reporter=list
Running 7 tests using 7 workers
  ✓  2 [chromium] › …/api.spec.ts:35:3 › customers API › a bad email is a 422 that names the field (49ms)
  ✓  1 [chromium] › …/api.spec.ts:55:3 › customers API › a stale update is refused with 412 (74ms)
  ✓  4 [chromium] › …/api.spec.ts:47:3 › customers API › a duplicate email is a 409 (85ms)
  ✓  3 [chromium] › …/api.spec.ts:97:3 › orders API › the server computes the total (88ms)
  ✓  6 [chromium] › …/api.spec.ts:18:3 › customers API › create returns the customer and its address @smoke (108ms)
  ✓  5 [chromium] › …/api.spec.ts:113:3 › orders API › an illegal status move is a 409 (129ms)
  ✓  7 [chromium] › …/api.spec.ts:68:3 › customers API › the list is paged @smoke (153ms)
  7 passed (863ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY, 1.65 `params` handling): `params` is passed as a plain object
  (`{ page: 3, pageSize: 25 }`) and the run on 1.66.0 returns page 3; `toBeOK()` on the response.
  Custom matchers: `baseExpect.extend({...})` returning `{ message, pass, name, expected, actual }` with
  `this.isNot` (research/01-playwright-docs.md, Assertions).
- Resolved: the outline says "409 on a stale update"; the real API answers 412 `precondition_failed` for a stale
  `If-Match` (app/server/CONTRACT-NOTES.md), and 409 for a duplicate email and an illegal status move. The tests use
  the real codes. Order totals: `prd_008` (Task chair) is 18900 cents, two of them with 10 % off is 34020.
- Open: Zod. The outline wants responses validated with a schema library (Zod 4 per research/04-integrations.md).
  Zod is not a dependency of the course repo and package files are not changed by lessons, so the shape check is
  written with Playwright's asymmetric matchers. Add `zod` to package.json and swap `shapes.ts` if the lecture must
  show Zod; read the Zod 4 docs first.
- Open: the UML class diagram and the `/api/docs` capture are recording work.
