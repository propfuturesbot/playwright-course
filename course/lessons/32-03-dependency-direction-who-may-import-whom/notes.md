# 32.3 Dependency direction: who may import whom

- **Type:** concept
- **Code:** `import-rule.eslint.config.mjs`, `import-rule.spec.ts`, `add-customer.spec.ts`, `flows/add-customer.ts`, `flows/reuse-a-test.ts`, `pages/new-customer-page.ts`, `data/customer-builder.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The import rule written down as lint. `import-rule.eslint.config.mjs` uses ESLint's built-in
`no-restricted-imports` with `patterns`: flows and data may not import a `*.spec` file ("Nothing imports a test:
move shared code down."), and pages may not import a flow either. The small framework follows the direction: the
spec imports the flow, the flow imports the page object and the data builder, the page imports only a data type.
`flows/reuse-a-test.ts` is the new teammate's shortcut that imports a value from `add-customer.spec.ts`.
`import-rule.spec.ts` lints both flow files with the ESLint Node API from inside a test: the good flow has 0
errors, the shortcut gets the rule's message on line 2.

## Commands on camera

```sh
npx playwright test course/lessons/32-03-dependency-direction-who-may-import-whom --project=chromium --workers=1
npx eslint -c course/lessons/32-03-dependency-direction-who-may-import-whom/import-rule.eslint.config.mjs course/lessons/32-03-dependency-direction-who-may-import-whom
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
  ✓  1 [chromium] › …/add-customer.spec.ts:9:1 › a flow adds a customer (268ms)
add-customer.ts: 0 errors
  ✓  2 [chromium] › …/import-rule.spec.ts:13:1 › imports that flow downward pass (207ms)
line 2: '../add-customer.spec' import is restricted from being used by a pattern. Nothing imports a test: move shared code down.
  ✓  3 [chromium] › …/import-rule.spec.ts:21:1 › a flow that imports a test fails (2ms)
  3 passed
```

## Deliberate failure

`flows/reuse-a-test.ts` is the violation, kept on purpose and asserted by the test. The repository's own
`eslint.config.mjs` does not carry this rule, so `npm run lint` stays green.

## VERIFY

- Resolved: `no-restricted-imports` `patterns` with `group` and `message` (ESLint 10.16.0 rule docs); the ESLint
  Node API `new ESLint({ overrideConfigFile })` and `lintFiles` (ESLint docs, Node.js API reference).
- Resolved: the real messages above, 2026-12-13.
- Open: nothing.
