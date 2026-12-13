# Prompt for the exploring agent (Playwright MCP, headed)

Explore the "New order" form of Orderly at
http://localhost:4100/orders/new. Orderly runs locally with
`npm run app`. Sign in as admin@orderly.test / orderly123, and
as viewer@orderly.test / orderly123 for the role check.

Do not write test code. Do not change any file except
`scenarios/order-form.md`.

1. Walk the form: fill it, submit it empty, cancel the
   "Place order?" dialog, place an order, submit twice quickly.
2. Try the same as the viewer.
3. Write every scenario into `scenarios/order-form.md` in the
   format of `SCENARIO-FORMAT.md`.
4. End with a report: number of scenarios, anything that looks
   like a bug, and every element that has no stable role and
   name.
