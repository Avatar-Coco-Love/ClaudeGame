# 06 — Decisions log, part 54

Continues `06-Decisions-53.md` (part 53 near 7 KB after D-350; same rules: supersede, never edit; list rejected
alternatives). D-351 on.

## D-351 — While M27 waits on the owner: small patch slices, no new milestone (Design 287, `07-Build-Specs-40.md`)
- S-96e / f / g2 wait on Q-067 / Q-068; D-322 holds new gameplay milestones until M27 ✅. Build sessions meanwhile take
  patch slices that fix what play-tests find: S-98a (keys on a keyboard tablet), S-98b (Version history paging),
  S-98c (desktop ✦ strip). Order a → b → c; each one PR, a gate that fails on the old code.
- HUD play-test (S-97a…c, 14 viewports from `hudzone.cjs` `HUD_SHOT`): no change needed beyond S-98c.
- Rejected: starting M28 now (D-322's order, the owner's); building S-96e against a guessed backend (Q-068 open);
  idle Build sessions (the play-tests found real rough edges); a `main.js` split as its own slice (do it when a slice
  next grows it, Audit 279's watch).

## D-352 — Q-023 settled: the Keys row shows on touch once a hardware key is pressed (Design 287, S-98a)
- A keyboard tablet (iPad / Android with a keyboard) is coarse, so `usingTouch` hid rebinding for good. A key press
  outside a text field proves a keyboard; that session's Settings shows the Keys row. Not saved (a fresh session
  re-learns from the first key); the touch HUD stays glyph-only.
- Rejected: always showing Keys (dead row for phones); a Settings toggle (one more option for a rare device); saving
  the flag (stale if the keyboard is detached); switching the whole HUD to labelled buttons on a key press (a mouse
  move already does that via `usingTouch = false`; a keyboard alone doesn't aim).

## D-353 — B-151: the first hardware key with Settings open shows the Keys row at once (Audit 289)
- S-98a decided the row only when Settings opened, so a keyboard tablet that tabbed through an open Settings saw no
  Keys until it reopened. `input.js` calls `onSawKeys` once, on the first key; `keysui.js` re-decides the row there.
- Rejected: a second keydown listener in `keysui.js` (order-dependent on `input.js`'s, and a capture there stops it);
  re-deciding the row every frame (work for a one-time event); leaving it (Tab is a keyboard user's first key in a menu).
- Workflow (D-138): too much: none seen. Too little: S-98a's gate pressed its key only with Settings closed; a gate
  for a state flag also flips it while the view that reads it is open (noted in `keys.cjs`).

## D-354 — Portrait 341–400 px: ♪ ≡ beside the map again, bank in two columns (owner, Build 290; supersedes D-348)
- Owner (chat): upright on a phone, ♪ ≡ "directly to the left of the map, closer to the top". Measured (4-digit bank):
  the 3-column bank card ends x 211 (≤ 380) / 227; ♪ beside the map starts at w − 160 (200 at 360). Two columns
  (◆ ▲ / ● ≈ / ⬟) end it at x 163: ♪ ≡ fit beside the map from 341 px with ≥ 30 px clear; one row taller (left side,
  nothing there). The mode name shows again (left of ◎ it clears the narrower card). ≤ 340 keeps D-347.
- Rejected: shrinking padding / gaps / the map (360 needs 17 px; S-40 keeps the 15 px bank); ♪ ≡ side by side (wider);
  the two-column card at ≤ 340 too (ends 157–163 vs ♪ at 160: no room).

## D-355 — Owner: new gameplay goes on while M27 waits on the owner (Build 291; amends D-322 / D-351)
- Owner (chat): "you can keep building new gameplay for now until I'm ready to set up the store". D-322's hold (no
  gameplay milestone before M27 ✅) is lifted: S-96e / f / g2 stay parked until Q-067 / Q-068 are answered, and the
  next Design session (292) plans M28 (a new gameplay milestone, pillars in `01`) after S-98b. S-98c stays a slice.
- When the owner is ready, the store slices go first again (D-181: one loop at a time; M28 finishes its open slice).
- Rejected: idle patch-only sessions until the owner returns (the owner's ask); starting M28 without a Design session
  (D-139: specs first); dropping the parked store slices (still the release path).

## D-356 — M28 is the Knot: a lumen knot you cut free by carving a ring round it (Design 292, `07-Build-Specs-41.md`)
- Pillars: 1 (a lone square in a square moat: pure geometry), 2 (one rule, any carver, both modes), 3 (the shape
  you carve is the key: a new verb, *isolate*, on top of dig / tow / strike / heat), 4 (find → carve the moat → paid
  once; no layer), 5 (intent: aim at the moat cells; realized: the 8-connected island decides, and a stray hit on the
  knot shatters it). Replaces nothing; it gives aim care a reward without a creature (D-152) and fills Veil / Deep
  at both sizes (the 256-only Temper left 160 worlds out).
- Numbers start at: 4 Veil + 4 Deep, sealed 5×5, island ≤ 9 (a ring at distance 1 or 2), knot hp 6, pay Veil 8 ◆ + 1 ▲,
  Deep 10 ◆ + 2 ▲ (finite; S-99c tunes). Design 292 probe: a distance-1 ring costs ~4 s (Veil) / ~7 s (Deep) of beam.
- Rejected: mirror cells (no pay, D-280); fault chains (D-128); a 4-connected island (4 carves: no shape to make);
  a knot the beam can't hurt (pillar 3, and no risk to the tight ring); pay scaled by islet size (a second rule: Q-069
  asks after the gate); Shoal / Kiln knots now (one loop at a time; those rings own the Undertow and heat, Q-060);
  an Echo order to carve moats (the Echo mines ore; a new order is a new system).

## D-357 — Order while M28 runs; a milestone's minor follows ship order (Design 292)
- Order: S-98c (already specced, one small CSS patch) → S-99a → b1 → b2 → c. When the owner answers Q-067 / Q-068,
  the store slices go next after M28's open slice (D-355).
- D-108 numbered minors by milestone (M27 → v1.22). M28 may ship first: the minor counts milestones in ship order,
  so whichever of M28 / M27 ships first is v1.22, the other v1.23. Roadmap headings say "next minor" until then.
- Rejected: holding M28's minor bump until M27 ships (a finished milestone with no version); a 2.0 (no break in
  saves or play to mark).

## D-358 — Desktop ✦: the S-95 strip inline after the count (Build 293, S-98c)
- Measured: at Large text (1280×720 and 1440×900) the 20 px-tall count reached y 202 and the absolute strip started at
  y 200, so they overlapped; at size 1 they only just cleared. On desktop (`body:not(.touch)`) `#place-more` is now
  static, inline after the count (margin 4 px), before the key hint (moved before `<kbd>` in `index.html`); the
  button grows wider, not taller. Touch keeps the badge count and the bottom strip (kbd is hidden there anyway).
- Rejected: a taller desktop button (pushes the folded 1280×720 rows toward the aim zone); a smaller strip font (10 px
  is already the floor); hiding the strip at Large text (the read goes away for those who need it most).

## D-359 — Audit 294: toasts get their own file; `hudzone.cjs` folds where the CSS folds (Audit 294)
- Audit 279's `main.js` watch (593 lines) was carried twice, so it comes first (D-144) even though D-351 waited for a
  slice: the toast slot (queue, `KEEP` / `NOW`) moved word for word to `src/toast.js` (`clearToasts` for a new world);
  `main.js` 593 → 566, room for M28's wiring.
- Gate drift: `hudzone.cjs` `order()` guessed the portrait fold from the map's bottom, while `style.css` folds at
  ≤ 800 tall (≤ 840 wider). At 393×760, 412×780 / 800 and 430×800 (real phone viewports) the CSS rightly folds and the
  test wanted a column (fails there on the old test). Now it expects the fold where the CSS folds and still fails a
  column that would pass h/2 unfolded; 393×760 joins its viewports (screenshot: folded rows, clear of the card).
- Rejected: moving the CSS breakpoint to the test's guess (the fold costs nothing; the aim-zone check in `judge()`
  guards the real limit); adding all five probed sizes (one per failing band is enough, ~4 s each).
