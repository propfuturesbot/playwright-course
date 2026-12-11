# Pilot plan

The teaching question is how a test chooses between two things that both say “Sign in”. The form, its matching control and a field notebook recur at three scales. Mint follows a match, lilac marks semantic evidence and peach marks the physical analogy.

## Format

Landscape 1920 × 1080 at 30 fps. A persistent drawing surface, one-word-at-a-time captions with a boxed key word, and short diagonal wipes connect the scenes. The genuine sign-in button stays disabled through the inspection. The public demo account appears only in approved captures if needed. The voice is the entire audio mix.

## Picture and timing

| Scene | Part-local frame range, inclusive | Local time | Source and visual action |
| --- | ---: | --- | --- |
| A1 · The first bug hunt | 0–712 | 0:00.0–0:23.8 | Open on the current Orderly sign-in screen. Two captured targets carry the same words. The lens finds the heading and button. A field notebook records their difference as the question lands. Real Orderly screenshot and measured bounds. |
| A2 · Follow the match | 713–1,792 | 0:23.8–0:59.8 | A test slip travels past a mechanical Playwright reader. The browser page lifts off its base. A branching semantic view shows the heading and button, and the signal lands on the genuine control. The page and tree share one bracket. Course architecture palette, actual Orderly crop, and the Keyframes hardware-cutaway references. |
| A3 · Same words, different jobs | 1,793–2,719 | 0:59.8–1:30.7 | Brackets pick out the heading and button on the real form. Selecting the button role discards the heading but also admits the shop search button. Pause on the ambiguity. Measured native UI rectangles on the login and storefront. |
| A4 · Where names come from | 2,720–3,707 | 1:30.7–2:03.6 | A printer draws the name from a connected field label, the words on a button, and an authored ARIA label for the search icon. Enlarge the real search button so the viewer can see the words are absent there. Crops of the genuine Email field, buttons and catalog search icon. |
| A5 · The shop checkout moves | 3,708–4,740 | 2:03.6–2:38.0 | A physical point-of-sale display gains a new control. The same position now selects Hold. A second attempt tracks Checkout after the move, then returns to the actual Orderly button. The shop-assistant analogy in the outline. The till is an authored illustration. |
| A6 · Real Chrome DevTools | 4,741–5,971 | 2:38.0–3:19.1 | Inspect the disabled button on the empty Orderly form. Follow the actual selected text in Elements, keep that selection while opening Accessibility, then enlarge Chrome’s name and role rows. Hold the values long enough to read. Two native Chrome window captures of the same element, plus tight crops of the real rows. |
| A7 · Real Playwright guide | 5,972–6,879 | 3:19.1–3:49.3 | Move down the genuine documentation section to its recommendation. A note reads “The button named Sign in.” Finish on the spoken transition into the editor. Two native screenshots from the Locate by role section, scrolled and cropped away from code. |
| D1 · Remember | 0–1,242 | 0:00.0–0:41.4 | Turn through an illustrated field guide. Retain the job, the name, what survives a redesign, and where to check both values. Close on the same captured Sign in button and the exact goodbye. Desktop and mobile Orderly captures and the two native DevTools values. |

## Joining the lesson

Play Part A through its transition into the editor. Insert the independently recorded IDE and real test run, using c01 through c10 in that order. Cut to Part D after the test results. Both supplied movies are stereo AAC at 48 kHz and use the same landscape frame rate.

## Rebuilding the pilot

The composition and independent scene files live under `reel/src` and `reel/scenes`. The local Keyframes runtime supplies Remotion and the original motion curves. The same source renders each movie and its scene proofs. The reel’s node_modules link points at the supplied Keyframes runtime. For a fresh macOS setup, compile reel/scripts/scan.swift with the local Swift compiler and Vision framework to reel/build/screen-ocr before running the OCR stage. `reel/scripts/reading-holds.py` produces the edited audio and shifted word timings, then `make-timeline.py` prepares the 30 fps clock. Run `node reel/scripts/render.mjs proof` for stills or `node reel/scripts/render.mjs render` for the silent scene segments. `python3 reel/scripts/finish.py` joins and masters both parts, and `python3 reel/scripts/audit.py` checks their encoded frames. The saved recordings and timestamps are sufficient for a local rebuild.
