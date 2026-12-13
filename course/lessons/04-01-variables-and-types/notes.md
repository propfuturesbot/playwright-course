# 4.1 Variables and types

- **Type:** demo
- **Code:** `typed-values.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Values from Orderly held in labelled jars: a customer name (`string`), an "is active" flag (`boolean`) and an
order total (`number`), each declared with `const` and a type annotation, plus one value whose type TypeScript
infers without a label. `let` is used once, for a value that changes. The test checks each value against the real
pages: the row "Avery Abbot" on `/customers` shows "Active", and the row "ORD-1039" on `/orders` shows "$852.00".
Then one wrong value (a string in the `number` jar) is caught by `tsc` before any browser opens.

## Commands on camera

```sh
npx playwright test course/lessons/04-01-variables-and-types
npx tsc -p tsconfig.json --noEmit
```

Real results on 2026-12-12: the test, chromium (`python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › course/lessons/04-01-variables-and-types/typed-values.spec.ts:12:1 › typed values match the real pages (161ms)

  1 passed (1.4s)

VERIFY PASS
```

`npx tsc -p tsconfig.json --noEmit` on the committed file: no output (no errors).

## Deliberate failure

A string in the number jar. Edit `typed-values.spec.ts` (do not commit it):

- old text: `const orderTotal: number = 852;`
- new text: `const orderTotal: number = '852';`

Real output of `npx tsc -p tsconfig.json --noEmit` on 2026-12-12 (the edit was made in a copy named
`tmp-broken.spec.ts` in this folder, then deleted):

```text
course/lessons/04-01-variables-and-types/tmp-broken.spec.ts(7,7): error TS2322: Type 'string' is not assignable to type 'number'.
```

In VS Code the same line is underlined red with the same message.

## VERIFY

- Resolved: values from the running app (accessibility snapshots, 2026-12-12, seed day 2026-01-15): the
  `/customers` row for "Avery Abbot" has the cells "Active", "Standard", "Oct 17, 2025"; the `/orders` row
  "ORD-1039" has the total "$852.00". Order totals are not on the customers page, so the total comes from
  `/orders` (the outline says all three come from the customers page).
- Resolved: research/01 (TypeScript page): Playwright transforms TypeScript but does not type-check; the type
  check is `npx tsc -p tsconfig.json --noEmit`. Lecture 4.8 shows that the test still runs with the type error.
- Resolved: `npx eslint course/lessons/04-01-variables-and-types` is clean (no `no-inferrable-types` complaint
  with the repo's config), so the explicit annotations can stay for teaching.
- TODO(recording): Orderly `/customers` with DevTools Elements on the row's name, status and created date.
