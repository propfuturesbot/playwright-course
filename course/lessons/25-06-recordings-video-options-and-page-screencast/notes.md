# 25.6 Recordings: `video` options and `page.screencast`

- **Type:** demo
- **Code:** `order-film.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`video` as an object in `test.use`: `mode: 'on'`, `size`, and `show: { actions, test }` labels. The first test
places an order on Orderly's order form (two task chairs for Imani Abbot, total $378.00) and checks the video file
exists after `page.close()`. The second makes an annotated film with `page.screencast.start({ path })`,
`showChapter`, `showActions` and `stop()`.

## Commands on camera

```sh
npx playwright test order-film.spec.ts
```

Real result on 2026-12-12 (verify-lesson, chromium): `2 passed (6.9s)`. VERIFY PASS. Files written under
`test-results/`: `…the-order-flow-on-video-chromium/video.webm`, `…annotated-film-for-support-chromium/video.webm`
and `…/order-flow.webm`. They were not played here: TODO(recording) play them back.

## Deliberate failure

None.

## VERIFY

- Resolved: the `video` type in the installed 1.66.0 `test.d.ts`: `{ mode, size?, fps?, show?: { actions?:
  { duration?, position?, fontSize? (deprecated), cursor?, style? }, test?: { level?, position?, fontSize? } } }`;
  video modes are the same as trace (release notes 1.61).
- Resolved: `Screencast.start({ path, onFrame, size, quality, fps })`, `showChapter(title, { description, duration })`,
  `showActions({ duration, position, style, ... })`, `stop()` in the installed types.
- Resolved: "the video is only available after the page or browser context is closed" (research, Videos); the test
  checks the file after `page.close()`.
- Open (outline VERIFY): `screencast.start({ path: 'video.mp4' })` (Chromium only, 1.66) was not run; this lesson uses
  `.webm`. The `style` option was confirmed in types only.
