# 28.5 Pagination, sorting and filtering

- **Type:** demo
- **Code:** `list.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One test walks the customers list endpoint edge by edge, each case a `test.step`: every page at 25 per page with
no duplicate id and the right total (60); the last page half full (10); the sort order checked from the returned
values (company, letter case ignored, ties broken by id); a status filter returning only its rows (12 leads); a
search that matches nothing (`items: []`, `total: 0`); and a page past the end (`items: []` with the real total).
A typed `request.get<Page>()` keeps the field names checked.

## Commands on camera

```sh
npx playwright test list.spec.ts
npx playwright test list.spec.ts --ui
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `1 passed (730ms)`, VERIFY PASS.

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): query parameter names from the real OpenAPI document (2026-12-12): `page`,
  `pageSize` (10, 25, 50), `sort` (`name`, `company`, `createdAt`, `status`), `order`, `q`, `status`, `tier`,
  `country`; answer `{ items, page, pageSize, total }`; sorting ignores letter case, ties broken by `id`; a page past
  the end returns `items: []` with the real `total` (app/server/CONTRACT-NOTES.md).
- Resolved: `test.step` (research/01, test steps), `params` (APIRequestContext page).
- Resolved: a fixed seed: every fresh workspace has the same 60 customers (`ORDERLY_SEED_DATE` pins the dates).
