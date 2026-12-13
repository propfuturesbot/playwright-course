# 25.4 Component testing with the stories model

- **Type:** demo
- **Code:** `combobox.spec.ts`, `components.config.ts`, `app/web/src/components/Combobox.story.tsx`, `app/web/playwright/gallery/main.tsx`
- **Playwright:** 1.66.0

## What it demonstrates

Component testing as Playwright 1.66 does it: a normal test, the built-in `mount` fixture, and a gallery page
served by Orderly's own Vite dev server. No extra package.

- The story, `app/web/src/components/Combobox.story.tsx`, export `Countries`: Orderly's `Combobox` with the
  country list, as on the customer form. The story owns the state and writes the chosen country code into a
  hidden input (`data-testid="value"`) for the test to read. Its `error` prop comes from the test.
- The gallery, `app/web/playwright/gallery/` (`index.html` + `main.tsx`), written to the contract in the
  `playwright-component-testing` skill shipped with Playwright (`references/gallery-spec.md`): it finds every
  `*.story.tsx` under `src` with `import.meta.glob`, resolves ids like `components/Combobox/Countries` or any
  unique ending (`Combobox/Countries`), and renders into `#root`, reusing the root so `update()` keeps state.
  Vite serves it at `/playwright/gallery/index.html`; `vite build` ignores it.
- `components.config.ts`: a `components` project with `baseURL` at the gallery, `serviceWorkers: 'block'` and
  `reuseContext: true`, and a `webServer` that runs `npm run dev` in `app/web`.
- `combobox.spec.ts`: typing "ger" leaves Germany and Nigeria, clicking Germany records `DE`; ArrowDown,
  ArrowDown, Enter picks Australia (`AU`); after picking France, `component.update({ error: 'Check the
  country.' })` shows the error while the input still says France and the value is still `FR`.

The repository's main run skips this folder (`testIgnore`): its tests need the gallery's dev server.

## Commands on camera

```sh
npx playwright test -c course/lessons/25-04-component-testing-with-the-stories-model/components.config.ts --project=components
```

Real result on 2026-12-13: `3 passed` (`typing filters the countries`, `arrow keys and Enter choose a country`,
`a new error keeps the chosen country`).

## Deliberate failure

None.

## VERIFY

- Resolved: the project shape, `reuseContext: true`, `serviceWorkers: 'block'`, story ids, `mount('...')` and
  `component.update(props)` are in research/01-playwright-docs.md (Component testing) and in the skill files in
  `node_modules/playwright-core/lib/tools/skills/playwright-component-testing/`.
- Partly open (outline VERIFY): the docs' first step is `npx playwright init-skills` and a coding agent. The
  gallery here was written by hand to the skill's `references/gallery-spec.md` (the docs' hand-written
  alternative); `init-skills` itself was not recorded.
