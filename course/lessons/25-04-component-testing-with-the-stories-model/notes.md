# 25.4 Component testing with the stories model

- **Type:** demo
- **Code:** `app/SPEC.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `app/SPEC.md` is named only because it shows what is missing; it is not
code for this lecture.

The stories model needs a gallery page served by a dev server, `*.story.tsx` files and the setup from
`npx playwright init-skills` with a coding agent; the outline's VERIFY asks to record that real setup on the Orderly
repo. None of it exists: Orderly has no gallery entry, and creating it means changing `app/` and the package files,
which this lesson may not do.

## What it demonstrates

Planned: a `*.story.tsx` file with named exports for Orderly's country combobox, a `components` project with
`baseURL` at the gallery, `serviceWorkers: 'block'` and `reuseContext: true`, `mount('...')`,
`component.update(props)` and a `toHaveValue` check; run with `npx playwright test --project=components`.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: the project shape, `reuseContext: true`, `serviceWorkers: 'block'`, story ids and `mount('Button/Primary')`
  are in research/01-playwright-docs.md, Components.
- Open: run `npx playwright init-skills` and the setup on the Orderly repo (needs a person and package changes), then
  write and verify.
