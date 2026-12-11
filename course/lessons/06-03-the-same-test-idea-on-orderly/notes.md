# 6.3 The same test idea on Orderly

- **Type:** demo
- **Code:** `customers.spec.ts`, `no-web-server.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The same go, do, check idea on a real app: sign in on Orderly's sign-in page with the public admin account, open
Customers from the main menu, and assert that the seeded customer "Avery Abbot" is in the customers table.
Fields are found by label (`getByLabel`), the button, links, heading and table by role (`getByRole`).
The test spells out the full address and the sign-in steps on purpose: `baseURL`, `storageState` and `webServer`
remove them later in the course.

## Commands on camera

```sh
npx playwright test customers.spec.ts --headed
npx playwright test customers.spec.ts
```

Real result on 2026-12-10: `1 passed`. The root config starts Orderly by itself (`webServer`), or reuses the one
already running on port 4100.

## Deliberate failure

Not an edit: the same test with the app stopped. The root config would start Orderly, so this run uses the small
config in this folder, which starts nothing. Stop Orderly first (nothing may listen on port 4100), then:

```sh
npx playwright test -c course/lessons/06-03-the-same-test-idea-on-orderly/no-web-server.config.ts
```

Real output on 2026-12-10 (first lines):

```text
Running 1 test using 1 worker

  ✘  1 course/lessons/06-03-the-same-test-idea-on-orderly/customers.spec.ts:3:1 › a seeded customer is in the table (1.1s)

  1) course/lessons/06-03-the-same-test-idea-on-orderly/customers.spec.ts:3:1 › a seeded customer is in the table

    Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:4100/login
    Call log:
      - navigating to "http://localhost:4100/login", waiting until "load"

      3 | test('a seeded customer is in the table', async ({ page }) => {
      4 |   // Sign in. Every Orderly test will need these steps.
    > 5 |   await page.goto('http://localhost:4100/login');
        |              ^
```

## VERIFY

- Resolved: every role, label and name comes from accessibility snapshots of the built app on 2026-12-10:
  heading "Sign in", fields labelled "Email" and "Password", button "Sign in" (disabled until both fields are
  filled), heading "Dashboard", navigation "Main" with the link "Customers", table "Customers", and the row header
  link "Avery Abbot" (customer `cus_001` in the seed).
- Resolved: the test only reads, and it uses the default workspace "Demo Company". It stays stable as long as
  nobody deletes or renames that customer there. Tests that change data should create their own workspace
  (`course/lessons/_shared/workspace.ts`).
- Open: with `reuseExistingServer`, a learner's own running Orderly uses a database file, not the in-memory one.
  If they changed the demo data by hand, `POST /api/test/reset` puts it back.
