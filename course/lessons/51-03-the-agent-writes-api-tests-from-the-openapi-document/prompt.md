# Prompt given on camera

Write API tests for the customers endpoints of Orderly.

- The contract is `http://localhost:4100/api/openapi.json`.
  Use only paths, parameters and status codes it lists.
- Reuse `customers-client.ts` and the `customers` fixture in
  `fixtures.ts`. No raw `request.get` calls in the tests.
- For `GET /api/customers`: paging and sorting.
- For every error status the contract lists for
  `POST /api/customers` and `PUT /api/customers/{id}`, one
  test that provokes it and checks the error `code`, not only
  the status.
- A test that only checks status 200 is not done.
- Run the tests and paste the real result. Do not commit.
