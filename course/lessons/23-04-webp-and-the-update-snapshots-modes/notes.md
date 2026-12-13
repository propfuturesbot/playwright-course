# 23.4 WebP and the `--update-snapshots` modes

- **Type:** demo
- **Code:** `sign-in.spec.ts`, `webp.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A snapshot named `sign-in.webp` is stored as WebP; an unnamed one follows `expect: { toHaveScreenshot: { type:
'webp' } }` in the lesson config (the repo config, without that line, stores the same unnamed one as PNG). Then
each update mode, run for real with the lesson config: no flag (`default`), `--update-snapshots=missing`, bare `-u`
(`changed`), `all` and `none`, with an intended design change (the demo accounts in the dark theme).

## Commands on camera

All with `-c course/lessons/23-04-webp-and-the-update-snapshots-modes/webp.config.ts`. Real results on 2026-12-12:

1. `npx playwright test -c …` with no baselines: 2 failed, both "A snapshot doesn't exist at
   …/sign-in-chromium-darwin.webp, writing actual." (and `the-demo-accounts-1-chromium-darwin.webp`).
2. Same command again: `2 passed (1.1s)`.
3. `sign-in-chromium-darwin.webp` deleted, then `--update-snapshots=missing`: the file is written ("A snapshot
   doesn't exist ..., writing actual.") and the run passes: `2 passed (1.4s)`.
4. With the dark-theme edit (see below), no flag: "the sign-in page" passes, "the demo accounts" fails with
   `126634 pixels (ratio 0.95 of all image pixels) are different.`
5. `-u`: "…/the-demo-accounts-1-chromium-darwin.webp is re-generated, writing actual.", `2 passed (1.3s)`. Only that
   file's time changed (18:15:57); `sign-in-chromium-darwin.webp` kept 18:15:43.
6. `--update-snapshots=all`: `2 passed (1.6s)`; neither file's modification time changed (both images were already
   identical to the page).
7. Edit reverted, `--update-snapshots=none`: "the demo accounts" fails with the same 126634 pixels, nothing written.
8. `-u` again: the light baseline is re-generated, `2 passed (1.3s)`.

verify-lesson (repo config) after `--update-snapshots=missing` wrote `the-demo-accounts-1-chromium-darwin.png`:
`2 passed (1.0s)`, VERIFY PASS. TODO(recording): the same update from UI mode.

## Deliberate failure

The intended design change, first line of the test 'the demo accounts' (do not commit):

- old text: (nothing)
- new text: `  await page.getByRole('radio', { name: 'Dark theme' }).check();`

Real output (step 4 above): `126634 pixels (ratio 0.95 of all image pixels) are different.`

## VERIFY

- Resolved: `.webp` snapshot names and `type: 'webp'` (`type?: "png"|"webp"` in the installed `test.d.ts`; release
  notes 1.62/1.64).
- Resolved: modes `all`, `changed`, `missing`, `none`, `default`; no flag = `default`, flag without value =
  `changed`; since 1.65 `missing` passes the run (research, CLI and release notes). The real runs agree.
- Open: `all` left the files' modification times unchanged when the image was identical; check whether that is
  intended before saying "all rewrites every file".
- Open (outline VERIFY): the "Blink" expected/actual mode in the HTML report and Trace Viewer was not checked.

## Linux baselines

The `-linux` files in `sign-in.spec.ts-snapshots/` (the repo config's default location, used by CI) were written on
2026-12-13 in `mcr.microsoft.com/playwright:v1.66.0-noble` (the repo's own `node_modules`, one `chromium` project
with Desktop Chrome) against a fresh Orderly (in-memory database, seed date 2026-01-15) with
`--update-snapshots=missing`; a second run in the same image passed against them.
The capture (`course/video/captures/23-04`) sets these Linux files aside for its own runs, so the recording still starts with no baseline for the worker's platform, and restores them afterwards.
