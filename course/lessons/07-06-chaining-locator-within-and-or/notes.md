# 7.6 Chaining, `locator.within()`, `and`, `or`

- **Type:** demo
- **Code:** `operators.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

On the Playground page, two regions ("Billing address", "Shipping address") each have an Edit and a Save button.
Chaining finds Save inside one region; `locator.within(parent)` says the same thing button first. `and()` combines
two descriptions of one element (a list item that is also the card with a given test id). `or()` matches whichever
of two texts is on screen on `/playground/waiting`, where a message changes after a random 1 to 4 seconds.

## Commands on camera

```sh
npx playwright test operators.spec.ts
npx playwright test operators.spec.ts --ui
```

Real result on 2026-12-10: `4 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: `locator.within(locator)` from the API reference: "Returns a locator that matches this locator's
  elements inside each element matched by [locator]" (1.64 release notes). `or` and strictness: the locators guide
  warns that when both sides are on screen the `or` locator matches both and may throw a strict mode violation. Here
  the two texts never exist at the same time (`app/web/src/pages/playground/Waiting.tsx`).
- Resolved: names from the running app: regions "Billing address" and "Shipping address", results "Saved shipping
  address" and "Editing billing address", card test id `product-card-lmp-330` (Desk lamp), texts "Waiting for the
  courier..." and "The courier has arrived".
- Open: the outline's edit-customer modal does not exist (customers are edited on a page, `/customers/:id/edit`),
  and there is no "upgrade notice". The Playground regions and the courier message stand in for them.
- Open: no Orderly element has both a role and a `title`, so `and()` combines a role with a test id.
