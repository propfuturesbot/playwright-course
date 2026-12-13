# 23.6 Aria snapshots: strict matching, files and updates

- **Type:** demo
- **Code:** `navigation.spec.ts`, `strict.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's main navigation must contain exactly five links in order (`/children: equal` on the list); the customers
table header must match all the way down (`/children: deep-equal` on the row). The config default
`expect: { toMatchAriaSnapshot: { children: 'equal' } }` is in `strict.config.ts`. A snapshot stored in a file,
`{ name: 'main-navigation.aria.yml' }`, has no browser or platform in its name: one file for every browser. Then
updating inline templates with `-u` and `--update-source-method`.

## Commands on camera

```sh
npx playwright test navigation.spec.ts
npx playwright test -c course/lessons/23-06-aria-snapshots-strict-matching-files-and-updates/strict.config.ts
npx playwright test navigation.spec.ts -g "only these" -u
npx playwright test navigation.spec.ts -g "only these" -u --update-source-method=3way
```

Real results on 2026-12-12, chromium:

- First run: the file test failed with "A snapshot doesn't exist at …/navigation.spec.ts-snapshots/
  main-navigation.aria.yml, writing actual."; the other two passed. Then verify-lesson: `3 passed (1.6s)`, VERIFY PASS.
- Lesson config: `3 passed (1.0s)`.
- With the template's "Tasks" changed to "Task board", `-u` printed "New baselines created for: …/navigation.spec.ts"
  and `git apply test-results/rebaselines.patch`, and the run passed. The patch replaces the whole template with the
  full tree (`- navigation "Main":` and every `/url`) and drops `/children: equal`.
- `--update-source-method=3way` wrote `<<<<<<< HEAD` / `=======` conflict markers into the spec instead. The
  spec was restored afterwards.

## Deliberate failure

The stray-link case in reverse: remove the last item from the exact list (do not commit):

- old text: the two lines `      - listitem:` / `        - link "Playground"` at the end of the first template
- new text: (removed)

Real output on 2026-12-12: `Error: expect(locator).toMatchAriaSnapshot(expected) failed`, `- Expected  - 10`,
`+ Received  + 17`, with `+       - link "Playground":` in the diff. With the default `contain` the same template
passes.

## VERIFY

- Resolved: `/children: equal` sits as the first entry under the node; `equal`, `deep-equal`, `contain` (default);
  config `children: 'equal'`; `toMatchAriaSnapshot({ name: 'main.aria.yml' })` and "only one snapshot is saved even
  if testing with multiple browsers"; `--update-source-method` `patch` (default), `3way`, `overwrite`
  (https://playwright.dev/docs/aria-snapshots, read 2026-12-12).
- Resolved: `[required]` is present in 1.66.0 snapshots (23.5's real run).
- Open: the feature-flag extra link does not exist in Orderly; the deliberate failure stands in for it.
- Open (outline VERIFY): `<option>` names using `label`, and the 1.65 unrendered-text change, were not checked on
  the guide page (it does not mention unrendered text). `overwrite` was not run.
- Open: the empty template `toMatchAriaSnapshot('')` was not run.
