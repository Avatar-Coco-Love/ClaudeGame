# 06 — Decisions log, part 53

Continues `06-Decisions-52.md` (part 52 at 7.4 KB in build 280; same rules: supersede, never edit; list rejected
alternatives). D-344 on.

## D-344 — Store pictures: a seeded, staged Playwright run; 2 small portrait shots ship with the site (Build 280, S-96g1)
- `tools/storeshots.cjs` (dev tool, not in smoke) pins New World to pinworld's seed, no `?dev`, a small bank so the
  HUD's bank card shows (it hides at 0). Phone 360×640 at DSF 3 = 1080×1920, tablet 960×600 at DSF 2 = 1920×1200, both
  touch. The beam is driven by setting the touch sticks in the page, never the mouse: one mouse move flips the HUD to
  its desktop hints ("WASD to move"), wrong on a phone shot. Aim = the nearest ore cell, so a shot follows the seed.
- Surge fight: Glitches path through open cells only and stalled ~400 px out in rock, so the run opens a 7×7 pocket
  (no yield, `dev.teleport`'s way) and brings the 2 nearest Glitches into it. Staged, but every sprite is the game's.
- The manifest's 2 shots are phone-1 / phone-2 scaled in the page until each PNG is ≤ 300 KB (468×832: 292 / 272 KB);
  the full-size pictures stay in `store/` (committed, not deployed: the owner uploads them). The feature graphic's
  "Lumen Core" is 66 px in the title's font stack, 392 px = 38 % of 1024, ending left of the core at the centre.
- `store/listing.md` holds the Play text; `store.cjs` checks Play's limits (30 / 80 / 4000 / 500) and that the full
  text says no ads, no account, offline, Drift and Surge.
- Rejected: JPEG shots for the manifest (blurs the thin neon edges; PNG at a smaller size reads better); a mouse-driven
  run (desktop hints, above); waiting for Glitches to arrive (they never did in 10 s); pictures in `icons/` at full
  size (1.4 MB each in every deploy).

## D-345 — B-148 closed: the reload's go back stays in one document (Build 281; corrects D-343's measurement note)
- Measured in Chromium (desktop, and phone emulation at 4× CPU), 3 runs each, 0 / 1 / 2 layers open: an init script
  counts documents in sessionStorage. A reload makes exactly one document and one load event; the `history.go(-d)`
  is same-document (the reloaded page owns the whole entry run). Time to title 0 layers 633–1063 ms, 1–2 layers
  669–972 ms (noise, no gap); no flash (one document, nothing repaints). Leaving to another page and back (no bfcache) is also one load.
- D-343's "a second, cross-document load" was inferred, not counted: wrong. `back.cjs` now asserts one document per
  reload (fails when back.js reloads once more on purpose). No code change in `back.js`.
- Rejected: moving the go into an inline `<head>` script (saves nothing measurable; a second copy of the rule);
  skipping the boot while the go lands (no second boot exists to skip).

## D-346 — HUD buttons leave the space under the map (owner-approved, Design 282; specs S-97a…c, `07-…-39`)
- Owner (chat): ♪ ≡ "left of the map, one on top of the other", the actions "extend down" in line with ⟂. Mock-ups
  over the live game; owner: "go with the ones you think". Chosen: portrait touch ♪ ≡ stacked left of the map, the
  actions one glyph column under its right edge (⟂ ◎ ✦ ◇ ❖), the 1 s mode name left of ⟂; where that column would
  reach the aim zone (short phones, 1024×768 tablets) it folds to two columns (⟂ ◎ / ✦ ◇ / ❖). Landscape touch: ♪ ≡
  stacked, actions in two rows left of them (✦ ◎ ⟂ / ❖ ◇). Desktop: ♪ ≡ stacked, a named column under the map,
  folded below 840 px tall (measured: ❖ reaches the aim zone at 1280×720 and 1280×800).
- Rejected: labelled wide buttons ("Option B": 3× as wide, eats a phone's right third); the plain column in landscape
  (runs into the aim zone, ❖ off-screen); keeping today's row under ♪ ≡ (the owner's ask); a JS-measured layout
  (CSS media thresholds from the measured sums do it; hudzone guards them).

## D-347 — Narrow portrait phones: ♪ ≡ leave the map's row (Build 283, amends D-346 / S-97a)
- Measured: at 320×568 a 4-digit Surge bank makes the HUD card 199 px wide (to x 211), 128 tall; ♪ ≡ beside the
  map start at x 160, so they lay on it (B-034 / B-089 / S-40 checks failed). ≤ 380 × ≤ 800: ♪ over ≡ drop to column 1
  beside ◇ / ❖ (still left of the map's column); ≤ 340: that lower cell is on the core's disc, so ♪ ≡ sit as a row left
  of ◇ ✦. The 1 s mode name would sit on the card there: the toast names the mode (as D-238 short landscape).
- Rejected: a smaller bank (S-40 keeps 15 px); ♪ ≡ at the far left under the card (apart from the cluster).

## D-348 — ♪ ≡ below the map up to 400 px wide, any height (Audit 284, B-149; amends D-347)
- Measured (a 256 world's bank 8888 ◆ 8888 ▲ 888 ● ≈ ⬟): the card ends at x 211 (375), 227 (384–393); ♪ beside the map
  starts at w − 160: 215 / 224 / 230 / 233. So 384×854 overlapped, 375 / 390 / 393 had 3–4 px. D-347's rule stopped at
  380 and 800 tall (375×812 missed it). Now ≤ 400 at any height: ♪ over ≡ in column 1 rows 3–4 (beside ◎ ✦ or ✦ ◇);
  the name hides only when folded (≤ 800), where left of ◎ it would reach the card. 412+: 16 px clear, unchanged.
- Rejected: a narrower card (wraps taller, into the ◇ ❖ cells); measuring the card in JS (CSS threshold + hudzone guard).

## D-349 — Landscape touch HUD: two rows left of ♪ ≡ (Build 285, S-97b of D-346; B-150)
- Same grid for `max-height: 480px` coarse touch and touch tablets 481–640 tall and > 480 wide (1024×600: S-97a's fold
  put ❖ at y 308 > 300, B-150). Rows end at 12 + 96 px. The mode name hides there (it would sit on ◎); the toast names it.
- The grid is scoped to `body.touch`; the old absolute ✦ ❖ ◇ rule stays only for a coarse screen driven by a mouse
  (`usingTouch` false, labelled buttons), which the grid's 44 px cells don't fit.
- Rejected: dropping the old rules (a mouse on a touch laptop would get 78 px buttons in 44 px cells); folding S-97a
  further for 1024×600 (three rows still reach 300 with a 140 px map).
## D-350 — Desktop HUD: ♪ over ≡ left of the map, named actions under it (Build 286, S-97c of D-346)
- Scoped `body:not(.touch)` under `(pointer: fine), (min-height: 481px)`, so a coarse screen under 481 tall driven by a
  mouse keeps D-349's old row. One grid column: map, ⟂ ◎ ✦ ◇ ❖ right-aligned; below 840 tall rows ⟂ / ◎ ✦ / ◇ ❖ (bottom
  308; 1280×720's aim zone starts at 360). ♪ ≡ sit absolute at the map's left (right 148 px, 104 ≤ 480 wide).
- Rejected: ♪ ≡ as a grid column (the folded rows ◎ + ✦ are wider than the 140 px map, so a column pushed ♪ ≡ off the
  map's edge); glyph-only desktop buttons (the names and key hints teach the keys, D-346).
