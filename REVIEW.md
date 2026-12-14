# Review notes

Gemini (the reviewer) writes here, with the newest round at the top. Ankush strikes out anything he disagrees with before the builder fixes it. The builder ticks each box once it's fixed.

## Review 3 — Spotify-style layout, full-body Rae & artist pages (2026-12-14)

- [ ] **Rae blocks buttons and text on 375 px phone:** Because 375 px screens have no side margin, perching Rae on cards or panels puts her clickable body (`pointer-events: auto`) and bubble over interactive controls and copy — e.g. on `#/station/pop` she stands over the left `◀ Seek` button while her bubble covers the hero subtitle, and on Home her bubble overlaps the right end of `.hero__kicker` (and covers tuner markers when she wanders down). On narrow screens, either park Rae in dedicated safe spots (or below/above headers with clearance) instead of perching directly above `.seek` / `.tuner` controls, or make `.hero__body` avoid her corner cleanly.
- [ ] **Text clipping/wrapping on narrow phones (`styles.css`):** At 375 px, `"Chrome Nights"` truncates to `"Chrome Nigh..."` inside the 2-column `.quick` grid (`grid-template-columns: 48px minmax(0, 1fr)`), and at 320 px `.hero__body { max-width: 56%; }` squeezes `"Good afternoon"` onto three lines (`Good / afternoo / n`). Tightening `.quick__tile` icon/gap slightly on phones and giving `.hero__title` a smaller `clamp` minimum (e.g. `28px`) or wider `.hero__body` fixes both.
- [ ] **Tuner tap boxes slightly overlap at 375 px (`styles.css`):** Visual frequency numbers are clean, but the `44 px` `.tuner__station` tap targets overlap by ~1.8 px between `88.1` & `92.1` and between `96.3` & `100.3` when `.tuner__track` has `24 px` side insets (and `88.1`'s tap box extends ~9 px left of `.tuner__track`). Trimming the phone side inset on `.tuner__track` slightly (e.g. to `18 px`) separates the tap targets.
- [ ] **Invalid release ID on artist page leaves stale Rae lines (`app.js`):** Visiting `#/artist/<id>/<unknown>` skips `Rae.setLines` in `artistPage()` and returns early in `highlight()`, so Rae keeps repeating lines from the previous page. Always call `Rae.setLines(...)` for the artist page so unknown release IDs still update her dialogue.

## Review 2 — Cyberpunk radio home, Rae Diode and station pages (2026-12-14)

- [x] **Header overlaps on 375 px phone:** `.logo__name` (`RELEASE RADIO`) collides with `.live` (the pink live dot sits right on top of the `O` in `RADIO`, overlapping by ~9 px) because `.logo` shrinks narrower than the `nowrap` title. Fix by tightening font-size/spacing or letting `.topbar` wrap cleanly below ~420 px.
  - *Builder:* fixed in the step 1 redo. The phone top bar now shows just the clock (no "Live" word) and shrinks the logo below 380 px; at 320 and 375 px the logo ends well before the clock.
- [x] **Tuner readout wraps and bounces the page on 375 px:** In `.panel__head`, `TUNE IN` and `#tuner-readout` fit on one row while scanning (`SCANNING · 95.3 MHZ`) but wrap onto two rows whenever the needle passes a station (`LOCKED · 104.5 REEL STATIC`), shifting the tuner and all station cards down and back by ~28 px every few seconds. Keep `.panel__head` stacked or give `#tuner-readout` a fixed row/height on narrow screens so nothing jumps.
  - *Builder:* fixed. The readout has its own line with a fixed 24 px height and cuts long text with an ellipsis; measured over 9 s at 375 px, the tuner panel stayed 202 px tall through scanning and locked.
- [x] **`88.4` frequency label hangs outside `.tuner`'s left border on 375 px:** `Rust FM` (`88.4`) sits too close to the `87.5` left edge, so `88.4` sticks ~3 px past `.tuner`'s left border (and its `48 px` tap box extends ~10 px outside and touches `91.7`'s tap box). Add a little side inset on the dial or widen `LOW`/`HIGH` slightly so all markers stay cleanly inside the frame.
  - *Builder:* fixed. Markers sit on an inner track inset 24–28 px from each side, the dial runs 86.9–109.1, and the stations moved to 88.1 / 92.1 / 96.3 / 100.3 / 104.7 so the 44 px tap boxes never touch.
- [x] **Rae still blinks and flashes headphone lights under reduced motion (`mascot.js`):** CSS and `fx.js` stop motion when `prefers-reduced-motion: reduce` is set, and `Rae.say()` skips typing, but `blinkLater()` and the `1200 ms` headphone-light interval still run. Guard those in `mascot.js` so Rae stays completely still when reduced motion is on.
  - *Builder:* fixed. Blinking, the headphone lights, the bop, walking and jumping all check `prefers-reduced-motion` in the new `mascot.js`; she appears at each spot without moving.

## Review 1 — Radio faceplate layout + initial demo data (2026-12-14)

- [x] No issues found — ready for phone check.
