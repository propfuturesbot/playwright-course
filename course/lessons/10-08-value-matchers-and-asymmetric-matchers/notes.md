# 10.8 Value matchers and asymmetric matchers

- **Type:** demo
- **Code:** `customer-api.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Once a value has left the page, the non-retrying matchers are the right tool. The tests read JSON from Orderly's
REST API with `page.request.get()` (the session cookie of the signed-in page is shared) and check only the parts
that matter: `toMatchObject` for a few fields of customer `cus_001`; `toEqual` with `expect.objectContaining`,
`expect.stringContaining` and `expect.any` for fields whose exact value does not matter; `toBe`, `toHaveLength`,
`toContainEqual` and `expect.arrayContaining` on a search result; and `expect.closeTo` for a discounted order
total in dollars, where the exact value has more decimals than money can hold.

## Commands on camera

```sh
npx playwright test customer-api.spec.ts
```

Real result on 2026-12-10: `3 passed`, each in about 0.1 s (no page is opened after sign-in).

## Deliberate failure

Edit `customer-api.spec.ts` (do not commit it), then run
`npx playwright test customer-api.spec.ts -g "one customer"`:

- old text: `      email: expect.stringContaining('@example.test'),`
- new text: `      email: expect.stringContaining('@orderly.test'),`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path):

```text
    Error: expect(received).toEqual(expected) // deep equality

    - Expected  -  4
    + Received  + 14

    - ObjectContaining {
    -   "createdAt": Any<String>,
    -   "email": StringContaining "@orderly.test",
    -   "version": Any<Number>,
    + Object {
    +   "company": "Bluefern Supply",
    +   "country": "US",
    +   "createdAt": "2025-10-17T09:00:00.000Z",
    +   "email": "avery.abbot@example.test",
    +   "id": "cus_001",
    +   "name": "Avery Abbot",
    +   "newsletter": true,
    +   "notes": "Prefers email. Orders office supplies every quarter.",
    +   "phone": "+1 555 0100",
    +   "status": "active",
    +   "tier": "standard",
    +   "updatedAt": "2025-10-17T09:00:00.000Z",
    +   "version": 1,
      }
```

The `createdAt` value depends on the seed day of the running server (`2025-10-17` with
`ORDERLY_SEED_DATE=2026-01-15`).

## VERIFY

- Resolved (outline VERIFY "customer endpoint path and response shape"): `GET /api/customers/:id` returns
  `{ id, name, email, phone, company, country, status, tier, notes, newsletter, createdAt, updatedAt, version }`;
  `GET /api/customers?q=Abbot` returns 5 items and `total: 5`; `GET /api/orders/ord_024` has `subtotal: 49725`,
  `discountPercent: 10`, `total: 44753` (cents). Checked against the running app and
  `app/server/CONTRACT-NOTES.md` on 2026-12-10.
- Resolved: matcher behaviour from the `GenericAssertions` API page, read on 2026-12-10: `toMatchObject` allows
  extra properties; `expect.objectContaining` matches a superset; `expect.closeTo(expected, numDigits)` is for use
  inside `toEqual`, and "When just comparing two numbers, prefer `expect(value).toBeCloseTo()`". The test uses
  `expect.closeTo` inside an object on purpose, to show the asymmetric form.
- Resolved (interview question 3): `toEqual` ignores `undefined` properties; `toStrictEqual` checks them and the
  object types; `toMatchObject` allows extra properties (same API page). Not shown in code.
- Resolved: the test only reads data, so it uses the shared demo admin.
