# 06 — Decisions log, part 59

Continues `06-Decisions-58.md` (part 58 at 6.2 KB after D-382; Design 317's entries would bring it near 8 KB; same
rules: supersede, never edit; list rejected alternatives). D-383 on.

## D-383 — Design 317: the Ledger play-tested; M31 is the Seam (pillars 2, 3, 4)
- Play-test (`07-…-45`): the Ledger reads right end to end at 390×844 and 320×568 Large, no bugs. One misread: in a
  leaning world the title line shows the overall best (often a Plain run) as if it were that leaning's. S-101d: the
  line names the leaning's own best, or "first Heavy run". Kept: "Best Knotted" equal to this run's time (the record).
- **M31 the Seam:** a 7–9-cell bent line of grain rock in Veil / Deep (3 a ring) that pays once when cut end to end
  along its grain; a break out of grain snaps it (dense rock, no pay). Serves pillar 3 (the world is the toy: the
  path you carve is the key) and pillar 2 (one rule for any carver, no enemy needed). It replaces nothing; it reuses
  the site chain, the knot's warn tick and the leaning machinery (S-102d adds "Grained", so M29's pick gains a fifth).
- Probe (16 seeds × 160 / 256, all sites placed): Veil keeps ≥ 8 free 3×11 windows 14 apart, Deep ≥ 17: 3 a ring,
  6 under a leaning, fit.
- Rejected: a seventh *hidden* family with no new rule (more of the same, pillar 4); seams that heal (Gel beads already
  regrow); a timed seam (the Chord's rule); unbreakable out-of-grain cells (pillar 3); partial pay for a half-cut seam
  (Q-073, leaning no: the snap must cost the prize, as the knot's shatter); M27 e / f / g2 first (still wait on the
  owner, Q-067 / Q-068); a quality-only milestone (no debt carried twice, `04-…-4`).

## D-384 — M31 order and version
- Order: S-101d (the M30 follow-up, small) → S-102a (rule, sites, pay, save, first look: usable alone) → b (reads,
  sounds, map, Guide, legend) → c (`seamrun` gate sets `SEAM_PAY`) → d ("Grained" leaning). M31 ✅ at d → v1.25.
- New files `seam.js` / `seamview.js` keep `main.js`, `render.js`, `config.js` and `game.js` (all 566–589 lines) under
  600: at most a call or a line in each.
- Rejected: the gate before the reads (a bot cannot judge the look, and b's warn tick changes how often a player
  snaps); the leaning in a (an untuned pay doubled); S-101d folded into S-102a (two systems in one PR, D-063).

## D-385 — S-101d built: the title line's leaning best
- `ledger.js` `cycleLine(cyc, lean, records)` makes the title's cycle line (`main.js` one call): a leaning world shows
  `leanBest` of its leaning ("Cycle 3 · Heavy · best 12m 40s"), none yet → "first Heavy run"; Plain unchanged.
- The leaning line drops "to light every Spire": measured at 320×568 Large it took 3 lines with it, 2 without (spec ≤ 2).
- Rejected: a second line for the overall best (spec: no new line); keeping the tail with a smaller font (Large text
  is the player's pick).

## D-386 — Audit 319: B-157 the empty Cycles sheet; `ledger.cjs` runs alone in full
- B-157: with no valid finish (junk times) the Cycles sheet put its note as a `<p>` inside the `<ol>`; now an `<li
  class="cy-none">` (same look). New `ledger.cjs` check fails on the old code ("P.cy-none").
- `node tests/ledger.cjs` ran its node checks only (its browser checks ran in smoke alone); now `runStandalone`, as 65
  other test files. 26 more files with `browserChecks` do not use it (most predate it): Debt, no check yet.
- Rejected: hiding the cycle line when the ledger is empty (a cycle ≥ 1 save did end a world; the note says why the
  sheet is bare); a docs.cjs rule forcing `runStandalone` everywhere (26 files in one audit PR: too big, D-063).

## D-387 — S-102a built: Seams (rule, sites, pay, save 42, first look)
- `seam.js`: sites drawn last in `siteChain` (after the knots, clear of them); one world break listener for any carver.
  In grain = an end or a path neighbour open (the site's own `open` list, so a woven cell never counts); out of grain
  snaps (cells left `retype` to dense). Save 42: `seams` (0 / 1 / 2) + `seamSkip` (path or 8-neighbour seen, D-023;
  the upgrade draws with the save's own leaning). `seamview.js`: grain line + caps; toasts. Minimap cell copper now.
- Measured (64 seeds × 160 / 256): the spec's gap 8 / inset 3 placed all 6 in only 12 / 32 worlds at 160 (the Veil
  band is 58 % open cave at 256). Gap 6 (path cell to any site / seam cell), inset 1 (the seal keeps it in the ring),
  path cells any natural rock / ore, 4 000 tries: 128 / 128 worlds place 3 + 3. Doubled (S-102d) places 6 + 6 in 123
  / 128: S-102d must test a leaning's fit at ≥ 15 / 16, as `lean.cjs` does.
- Sites keep off each Spire's footprint and its four Wake lanes (+ 1): a lane cleared a seam (`wake.cjs` caught it).
  Distances read from one `near` grid (stamped discs), cheapest refusals first: smoke's `new Game` leaning ratio hit
  1.61× with a per-try site scan; now seams cost ~2 ms a 256 world, ratio 1.10–1.12 (≤ 1.15, D-376).
- Family key `'seam'` (as `'knot'`), not the spec's `'seams'`. Bolides break no cells, so "a bolide break" is moot;
  checks use `world.hit` (Echo / Pulse / Arc path), `world.destroy` (Burrower), the real beam and a real Pulse.
- `colours.cjs`: SEAM_EDGE `#f0b080` ≥ 26 vs Veil / Deep fills and edges in 4 visions; knot (22), ores by shape (grain).
- Rejected: path cells plain rock only (still 2 / 64 short); a snap that keeps cut cells' state (they stay open: the
  world's); hashing seams into `lean.cjs`'s plain-world pin (it pins worlds before leanings; seams cleared there).

## D-388 — S-102b built: Seams read (front pulse, warn tick, sounds, map, Guide, legend)
- The open front's caps (a cell next to an open path cell) pulse at `SEAM_PULSE_HZ` 1.2 (alpha 0.2…1.0); an untouched
  end's cap stays steady, so "where the cut goes on" reads apart from "where a cut may start".
- Warn tick: the knot's rule (D-361 / D-362) with its own state on `game.seams`: `SEAM_WARN_S` 0.08 held straight, ≤ 1 /
  `SEAM_TICK_S` 0.3; a hit on a cell in grain neither ticks nor counts toward the hold. No hint line: `main.js` is at 578.
- Sounds (`audio.js`): `seamClick` 587 Hz (a cell in grain, not the last), `seamTick` 294 Hz triangle, `seamChime` 659 +
  988 Hz (pay; was the bank chime), `seamCrack` 196 → 86 Hz short (snap; was the knot's crack). All under the chord note.
- Map: a seen live seam draws its whole path in SEAM_EDGE, noted at its bend; legend glyph a bent copper line with a pale
  end cap; the row sits after Knot. 23 kinds fit (≤ 6 lines at 320 Large, ≤ 5 elsewhere): Seam needs no shared line.
- Guide row "⌐ Seam" after the Knot (pay from SEAM_PAY: 3–4 ◆, 1–2 ▲).
- Rejected: pulsing every cap (an untouched end would look already started); the knot's crack / bank chime kept (the
  spec asks for the seam's own); marking only the bend on the map (the path's direction is the puzzle).

## D-389 — S-102c / d refined after the Design 322 seam play-test (`07-Build-Specs-46.md`)
- S-102c measures and bands as `knotrun` (S-99c, D-333 / D-366): seam ÷ mine 0.8–1.5 a mode, Surge ÷ Drift 0.8–1.25,
  snap ≤ 10 % (by cause), median cut ≤ 20 s; tune `SEAM_PAY`, then `SEAM_LEN`. Guide test reads `SEAM_PAY`.
- S-102d family key `'seam'` (the code's), a doubled ring may hold 5 (probe: 256 Veil 5–6); build 1.099× ≤ 1.15.
- Rejected: S-102c's first bands (1.0–1.3, 0.9–1.1: tighter than the knot's for the same kind of prize, no reason);
  a look for a snapped seam (toast + crack read it; a new look is a shallow feature).
