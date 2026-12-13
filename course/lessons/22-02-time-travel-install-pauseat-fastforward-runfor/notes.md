# 22.2 Time travel: `install`, `pauseAt`, `fastForward`, `runFor`

- **Type:** demo
- **Code:** `timers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`page.clock.install({ time })` comes first, in `beforeEach`, before any other clock call. Test one pauses the clock
with `pauseAt`, opens the waiting playground and ticks the clock by hand with `runFor`: the "Confirm booking"
button (enabled by a 3-second `setTimeout`) is still disabled after 2000 ms and enabled after 1000 ms more. Test
two clicks "Show success toast" on the dialogs playground and closes the lid for five minutes with
`fastForward('05:00')`: the toast (4-second timer) is gone at once; `resume()` gives normal time back. Both tests
finish in well under a second.

Substitute example: Orderly has no session-expiry dialog or countdown yet (`app/SPEC.md` lists "session expiry
dialog" under later slices), so the real timers used are the 3-second button and the 4-second toast.

## Commands on camera

```sh
npx playwright test timers.spec.ts
npx playwright test timers.spec.ts --ui
```

Real result on 2026-12-12 (verify-lesson, chromium): `2 passed (929ms)`; "runFor: the 3-second button, tick by
tick" 137ms, "fastForward: the toast is gone at once" 197ms. VERIFY PASS. The UI mode run needs a person.
TODO(recording): UI mode timeline with each clock step.

Mention only: `setSystemTime` is for advanced cases only (docs).

## Deliberate failure

Show that time does not move by itself. In `timers.spec.ts` (do not commit):

- old text: `  await page.clock.runFor(1000);`
- new text: `  await page.clock.runFor(999);`

Real output on 2026-12-12, `npx playwright test timers.spec.ts -g tick`, after the 5 s expect timeout:

```text
    Error: expect(locator).toBeEnabled() failed

    Locator:  getByRole('button', { name: 'Confirm booking' })
    Expected: enabled
    Received: disabled
    Timeout:  5000ms
```

## VERIFY

- Resolved: install first ("MUST be called before any other clock-related call"), `pauseAt`, `fastForward('30:00' |
  ms)` fires due timers once ("like closing the laptop lid"), `runFor` fires all timers and animation frames,
  `resume()` (research/01-playwright-docs.md, Clock). `pauseAt` called before `page.goto` worked in the real run.
- Resolved: the timers in the app: `useAfter(3000)` on "Confirm booking" (`app/web/src/pages/playground/Waiting.tsx`)
  and the toast default of 4000 ms (`app/web/src/components/Toasts.tsx`).
- Open: the outline's real example (session expiry dialog after 30 minutes, the countdown) does not exist in
  Orderly. When it is built, replace the second test with `fastForward('30:00')` on the sign-out dialog.
