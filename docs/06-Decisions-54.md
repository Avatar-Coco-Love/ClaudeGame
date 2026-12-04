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
