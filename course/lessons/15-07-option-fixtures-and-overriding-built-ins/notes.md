# 15.7 Option fixtures and overriding built-ins

- **Type:** demo
- **Code:** `fixtures.ts`, `role.spec.ts`, `roles.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A typed option fixture `defaultRole: ['admin', { option: true }]` and an override of the built-in `page` fixture
that reads it: before every test the page is signed in to Orderly as that role and already on the dashboard, so
the test has no sign-in and no `goto`. `roles.config.ts` uses `defineConfig<RoleOptions>`, which makes
`defaultRole` a known, autocompleted `use` option, and sets it per project: "as admin" and "as viewer". The same
test runs twice and the Account menu shows a different role each time. Then the option flag is removed and the
runner refuses to let the config set the fixture.

## Commands on camera

```sh
npx playwright test -c course/lessons/15-07-option-fixtures-and-overriding-built-ins/roles.config.ts
```

Real result on 2026-12-12:

```text
Running 2 tests using 2 workers

  ✓  2 [as viewer] › …/role.spec.ts:3:1 › the account menu shows my role (208ms)
  ✓  1 [as admin] › …/role.spec.ts:3:1 › the account menu shows my role (229ms)

  2 passed (1.5s)
```

Under the repo config (no project sets `defaultRole`) the default `'admin'` applies; that run passed too.

## Deliberate failure

"The config may only set options". Edit `fixtures.ts` (do not commit it), then run the same command:

- old text: `  defaultRole: ['admin', { option: true }],`
- new text: `  defaultRole: async ({}, use) => use('admin'),`

Real output on 2026-12-12:

```text
  ✘  1 [as admin] › …/role.spec.ts:3:1 › the account menu shows my role (0ms)
  ✘  2 [as viewer] › …/role.spec.ts:3:1 › the account menu shows my role (0ms)

  1) [as admin] › …/role.spec.ts:3:1 › the account menu shows my role

    Error: project#as admin:1:1: Fixture "defaultRole" cannot be overridden in the configuration "use" section. Only fixtures registered with { option: true } can be set in the config.

  2 failed
```

## VERIFY

- Resolved: option fixtures `defaultItem: ['Something nice', { option: true }]`, typed config
  `defineConfig<MyOptions>(...)`, "array option values must be wrapped" (test-fixtures, research/01 line 360);
  overriding `page` with an option: `page: async ({ page, person }, use) => { ...; await use(page); }`
  (test-parameterize, research/01 lines 403-405). Release notes 1.60: "Runner errors when config overrides a
  non-option fixture" (research/01 line 131); the real error text is above.
- Resolved: page facts from the running app: the "Account" menu button; its header shows the user's name, email
  and "Role: <role>" (Shell.tsx); demo users `admin@orderly.test` and `viewer@orderly.test`, password
  `orderly123`.
- Open: array option values ("must be wrapped") are named, not shown in code.
- Open (recording): the HTML report with the two projects.
