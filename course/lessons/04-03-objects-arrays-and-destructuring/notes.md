# 4.3 Objects, arrays and destructuring

- **Type:** demo
- **Code:** `destructuring.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One Orderly customer as an object, the first three customers as an array of objects, and destructuring that
takes pieces out by name (`const { name, company } = avery`) or by position (`const [first, second] =
firstThree`). Then the same idea in the test signature: `async ({ page, request }) =>` destructures the fixtures
object and asks for two built-in fixtures. The test destructures API answers too (`{ admin }` from a fresh
workspace, `{ items, total }` from `GET /api/customers`), checks that the API's first three customers match the
array, and that the table row "Avery Abbot" shows "Bluefern Supply".

## Commands on camera

```sh
npx playwright test course/lessons/04-03-objects-arrays-and-destructuring
```

Real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › course/lessons/04-03-objects-arrays-and-destructuring/destructuring.spec.ts:21:1 › the table and the API agree (183ms)

  1 passed (907ms)

VERIFY PASS
```

## Deliberate failure

Ask for a fixture that does not exist. Edit `destructuring.spec.ts` (do not commit it):

- old text: `test('the table and the API agree', async ({ page, request }) => {`
- new text: `test('the table and the API agree', async ({ page, requests }) => {`

Real output of the test run on 2026-12-12 (a copy named `tmp-broken.spec.ts` in this folder, then deleted):

```text
Test has unknown parameter "requests".
   at course/lessons/04-03-objects-arrays-and-destructuring/tmp-broken.spec.ts:21
  19 |
  20 | // `{ page, request }` destructures the fixtures object too.
> 21 | test('the table and the API agree', async ({ page, requests }) => {
     | ^
```

`npx tsc -p tsconfig.json --noEmit` on the same copy, first line:

```text
course/lessons/04-03-objects-arrays-and-destructuring/tmp-broken.spec.ts(21,52): error TS2339: Property 'requests' does not exist on type 'PlaywrightTestArgs & PlaywrightTestOptions & PlaywrightWorkerArgs & PlaywrightWorkerOptions'.
```

## VERIFY

- Resolved: built-in fixtures `page`, `context`, `browser`, `browserName`, `request` (research/01, fixtures page).
- Resolved: `GET /api/customers` returns `{ items, page, pageSize, total }`, default sort by name ascending, page
  size 10 (app/server/CONTRACT-NOTES.md). A seeded workspace has 60 customers; the first three by name are
  Avery Abbot (Bluefern Supply), Avery Calloway (Granite Peak Tools), Avery Ellery (Lanternworks), from the
  running app's table and API on 2026-12-12.
- Resolved: the test works in its own workspace (`_shared/workspace.ts`), so the count of 60 cannot be changed by
  another test running at the same time.
- Resolved: `npx eslint course/lessons/04-03-objects-arrays-and-destructuring` is clean.
- TODO(recording): DevTools Network on `/customers` showing the customers response as a JSON list of objects;
  https://playwright.dev/docs/test-fixtures at its built-in fixtures section.
