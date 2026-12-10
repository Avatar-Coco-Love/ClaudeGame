# 07 — Build Specs, part 46: M31 the Seam, S-102c / d refined (Design 322, D-389)

Part 45 holds M31's idea, S-102a / b (built: D-387, D-388) and the cut list. Order: S-102c → (M32, M33) → S-102d (M31 ✅, v1.27, D-406).
One PR each (D-063), each usable end to end (D-139). `main.js` (578), `render.js` (588), `config.js` (590), `game.js`
(567) near 600: no new lines there; the gate in `tools/`, numbers in `config-2.js`.

**Design 322 play-test** (v1.24.262, real touch sticks through CDP touch events: left thumb moves, right thumb aims and
mines; a pinned New World, a pocket carved at a seam's end, foes off): 390×844 Drift Veil (9 cells, from end 0), 320×568
Large Surge Veil (7 cells, from the far end), 390×844 Surge Deep (8 cells): each cut clean round its bend, one pay at the
last cell ("Seam cut clean +3 ◆ +1 ▲" / "+4 ◆ +2 ▲"), pickups burst there, the map row gone once spent. A tunnel met
at the side of the 2nd cell (390×844 Drift): the first hit snapped it ("The seam snapped", no pay, cells dense). Map:
the copper L and "Seam" legend row (1 line at 390); Guide at 320 Large: the Seam row wraps in the card, no overflow.
No page errors, no bugs. Seen: the front cap reads as "cut here next" at both sizes; a starter beam (range 3 cells)
takes several seconds a Deep cell, so a seam there is a mid-build prize, as the knot. A snapped seam leaves dense rock
that looks like the ring's own (toast + crack carry it; kept: no new look, pillar 4). **Probe** (node, 16 seeds × 160 /
256): plain 3 seams every ring; seams × 2 place 6 / 6 at 160, at 256 Veil 5–6 (mean 5.9), Deep 6; `new Game` at 256
seams × 2 ÷ plain 1.099 (fastest of 5, 12 seeds; Knotted 1.117 in the same run; the cap is 1.15, B-158 → Audit 324).

## S-102c — `seamrun` gate: seam worth against the mine, Drift against Surge
- `tools/seamrun.mjs` as `knotrun.mjs` (S-99c, D-366): per seed and mode a mid-build core (runBot route 'hook', seams on;
  anomalies, gel, chords, seeps, bolides, tempers, knots off; hunters, Glitches, the Burrower, weather on) on a cleared
  pad with a Relay in the Veil or the Deep (seed k: ring by bit 1, size 160 / 256 by bit 0). Once a live seam is seen,
  within DETOUR cells and the cargo has room, it takes a lane to the cell beyond the seam's nearer end, in line with
  the end's leg (paths never dig a live seam: `g.keepCells`), then beams each path cell from the one before it, stepping
  in as it opens, round the bend. Seam time = choosing the seam to the pay in the cargo (travel in); cut time = first
  beam to the pay. Seam worth = the pay over seam time (a seam has no ore of its own).
- Gate (smoke, 32 seeds × 20 min, beside knotrun): seam ÷ the ring's mine worth / min 0.8–1.5 a mode; Surge ÷ Drift
  0.8–1.25 (90 % interval, leave-one-seed-out in band, D-333); snap share ≤ 10 % (a snap counts, its seam time too);
  median cut ≤ 20 s. No verdict under 8 seeds or 10 paid in a mode. Tune order on a miss: `SEAM_PAY`, then `SEAM_LEN`.
  The snap share is reported per cause (Wide side ray, Pulse, Arc, other); > 10 % reopens Q-073.
- Checks (`seam.cjs`): `seamVerdict` (no verdict / PASS / FAIL) and the lane's end cell (beyond an end, in line, never
  a seam cell) on fixed sites; the gate line through `gates.cjs`. Guide / changelog read `SEAM_PAY`, so a tune moves
  no text (`guide.cjs` reads the number, not a pinned "3–4").

## S-102d — the "Grained" leaning (M31 ✅ → v1.27, after M33: D-406)
- `LEANINGS.grained = { family: 'seam', name: 'Grained', x: 2 }` (family `'seam'`, as `siteCount(…, 'seam', lean)` and
  `familyMax` already read; glyph the bent grain line). The offer stays two of five, seeded and fair (4 000 seeds: each
  38–42 %). A doubled ring may place 5 (sites are a ceiling: 256 Veil, probe above); `seams.max` already bounds skips.
- `leanrun.mjs` `GATE.seam = ['seamrun.mjs', 'seam', []]` (`--lean=grained`) (its own gate passes, Surge / Drift 0.9–1.1); `new Game`
  ≤ plain × 1.15 (probe 1.099). Chooser, Guide line, Ledger rows read it with no new code path. `MINOR_NAMES` 1.27 =
  M31; Version history names it (D-368 check).
- Checks (`lean.cjs`): all five met over 64 seeds and each 38–42 % over 4 000; a Grained world holds ≥ 5 seams a ring
  at 160 / 256 (8 seeds); the chooser's Grained card at 320 Large, no overflow; a format-42 save loads unchanged.
