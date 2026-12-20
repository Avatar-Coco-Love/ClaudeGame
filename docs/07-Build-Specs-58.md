# 07 — Build Specs, part 58: M41 the way out (Design 387, D-464)

Continues `07-Build-Specs-57.md` (M40 the goal said). One PR each (D-063); each slice usable end to end (D-139).

**Design 387 play-test** (v1.34.327). Fresh world (pinned seed), iPhone 12 touch 390 × 844: one upgrade bought, the
core 40 cells out (where Surgebot `mine` ranges, D-459): the goal line reads whole on 2 lines (B-176 fixed); the toast
"Entering the Veil"; the map view (N) shows the explored blobs, the Nexus and nothing of where 64 cells is. Screenshots
viewed; no page errors. Measured (scratch, `chooseSpires`, 200 seeds × 120 bearings, 256 world; a Spire is seen within
its 9 × 9 footprint + `CORE_REVEAL` ≈ 11 cells):
- **Nothing measures "64 cells".** The goal line gives a distance in a unit no screen shows; the rings are named on
  entry (Hearth 0, Veil 24, Deep 48, Shoal 80), but no line ties a ring to the Spires (they stand mid-Deep, 64–74).
- A straight dig from the Nexus to the Deep's edge (80) sees a Spire on **32 %** of bearings. The rest then sweep along
  the band: median **35 cells** (p90 79) going a random way round, 19 (p90 41) the nearer way. A start build digs Deep
  rock at ~0.8 cells / s (Drift, 16 cells in 20 s): a sweep is ~45 s median, ~100 s p90. Findable once the player
  knows how far out to be; the gap is the gauge, not the search.
- Balance read from Build 386 (the 8 s first mine gives 4 ◆ of the 8 ◆ first upgrade): Surgebot `mine` start build,
  6 seeds × 2 modes, banks 42.6 / 43.1 ◆ / min, so the first upgrade comes ~11 s of mining in. **No change** (D-464).

## S-112a — the goal line says how far you are (first; no save change)
- `spirehint.js` `goalText(g)`: "Relight five dormant Spires, 64–74 cells out (you: 41)" — the word and both
  distances from `SPIRE_WORD`, `SPIRE_D`; "you" = the core's distance from the Nexus centre in cells (the same measure
  the rings use), rounded down. Replaces `goalLine()` in `hint()` under the same `goalHint(g)` gate and place.
- The rounded distance goes in the HUD key, so the number updates live as the core moves (a DOM write only on change).
- Guide "Spires" paragraph and the finish card keep their text (no live number there).
- Checks (`spirehint.cjs`): a fresh Game with 1 upgrade, core planted 0 / 41 / 70 cells out → "(you: 0)", "(you: 41)",
  "(you: 70)" in both modes; moving the core 5 cells right changes the number within 0.3 s; the old S-111a gates still
  hold (0 upgrades, a Spire seen, tutorial, the ▲ wall wins). `hintwrap.cjs` sweeps the line with "(you: 199)" (the
  widest) at 360–480 px, normal + Large: ≤ 2 lines, no "…"; at 320 × 568 Large ≤ 2 lines. Fails on the old code.

## S-112b — the map view draws the Spire band (closes M41 → v1.35; no save change)
- `mapview.js` only (the minimap stays as is): while any Spire is unseen, two faint dashed circles about the Nexus at
  `SPIRE_D` (64 and 74 cells), the Spire colour at alpha ≤ 0.35, drawn under the marks; gone once all are seen (the
  marks then say where). Same in both modes; a 160 world too (the band is the same 64–74).
- Legend row "Spire band: the five stand between these rings" while drawn (`maplegend.js`); Guide "Spires" paragraph adds
  "The map (N) rings the band until you've found all five."
- Checks (new `spireband.cjs` or `mapview.cjs`): pixels on the 64-cell circle differ from the same map with all Spires
  seen; none drawn in the tutorial; legend row present / absent with it; `textsweep.cjs` the legend at 320 × 568 Large.
  One screenshot viewed. Fails on the old code.

## Cut (this pass)
- A bearing pointer or a ring on the minimap: still cut (D-459). The band says how far, never which way; the 32 % /
  35-cell search stays the player's.
- A "Spires lie ahead" toast on first entering the Deep: the live number says it every frame, a toast once.
- A wider Spire sight radius: changes how every site is found, not only the first.
- Retuning the first upgrade (8 ◆): measured fine above.
