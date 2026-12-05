# 07 — Build Specs, part 42: M28 the Knot, refined (Design 297, D-362)

Replaces S-99b2 / S-99c of `07-Build-Specs-41.md` (part 41 keeps S-99a / b1 as built). Order (D-362): S-99b2 → S-99b3
→ S-99c. One PR each (D-063), each usable end to end (D-139). Numbers in `config-2.js`; logic in `knot.js`, look in
`knotview.js`; `render.js` / `game.js` near 600: a call at most.

**Design 297 play-test** (v1.21.237). Browser, 1280×720 and 390×844, Drift and Surge, a Veil and a Deep knot, a d1 and
a d2 moat part cut, one cut to a single tie: the loop mark reads as its own glyph at both sizes, toasts and the pay
read well. But the islet outline (S-99b1) drew **0 edges in all 4 part-cut moats**: while any ring cell stands, the
knot's region joins the whole rock mass, so ≤ 18 cells only happens in an open cave. The player never sees which cell
still ties the knot. Node probe (real beam, mid build, 16 seeds × 160 / 256, all 8 knots, a 4-cell lane in, then the
ring cell by cell from the cell before it): every site freed, 0 shattered, cut time median (p90) d1 Veil 2.6 s (9.6),
Deep 5.7 (13.9); d2 Veil 6.4 (16.2), Deep 11.7 (24.4); Drift = Surge. Every d1 cut (128 / 128) grazes the knot:
1–2-frame hits (≤ 0.11 hp of 6) that tick 3 (Veil) / 7 (Deep) times and raise "don't hit it" during correct play.

## S-99b2 — The tie read and a quiet graze (fixes the S-99b1 read)
- **Ties:** per live seen knot, for d = 1 and 2 count the ring's open cells (EMPTY or WOVEN, the island rule's sense).
  Take the ring with the larger open share; if it is ≥ `KNOT_TIE_SHARE` 0.5, each still-solid cell of that ring draws
  a tie mark: an inset square outline in `KNOT_EDGE` at `KNOT_LINE_A`. So a half-cut moat shows exactly the cells left
  to cut, in either plan (tight or wide). Cached on the site, cleared by `knotBreak` as now (any break within
  `KNOT_NEAR`; woven rock laid later is picked up at the next break, as the free rule).
- The S-99b1 region outline (`KNOT_LINE_MAX`, the 18-cell flood) goes: it never shows in real play (cut, D-362).
- **Graze:** the warn tick and the hint need the knot under the beam ≥ `KNOT_WARN_S` 0.08 s straight (the sum of dt
  over consecutive frames it is hit; any frame without a hit resets it). The damage itself is unchanged.
- Checks (`knotview.cjs`, fail on today's code: no ties field): d1 with 4 of 8 open → 4 ties, 3 of 8 → none; d2 with
  8 of 16 open → 8; a woven ring cell counts open; unseen → none; freed → none. A 2-frame hit: no tick, no hint;
  a held beam: ticks ≤ 1 / `KNOT_TICK_S` and hints once. A d1 moat cut as the probe (the ray from the cell before it)
  on 8 seeds: 0 ticks, no hint, freed. Browser: the d2 moat cut to one tie draws 1 tie mark (screenshot).

## S-99b3 — Knot on the map and in the Guide (was S-99b2)
- `maplegend.js`: `GLYPH.knot` (reuse `knotMark`), `LEGEND` gains `['knot', 'Knot']` after Temper (22 kinds). Measure
  first: portrait ≤ 5 lines in both text sizes (D-329); if 22 breaks it, the legend's fit rule decides (no rename).
- A seen live knot marks the map at its cell; freed or shattered, none. Guide card (World group): the island rule in
  one line ("carve a ring round it; the marked cells still tie it"). Checks: `knotmap.cjs` (mark seen only, gone once
  spent, legend row), `mapview.cjs` fit, `guide.cjs`.

## S-99c — `knotrun` gate; M28 ✅
- Bot (mid build, both sizes, a real run as `temperrun`: hunters, Glitches, weather on): mine the ring's ore; a seen
  knot within `DETOUR` 30 cells is cut as the probe (a lane, then ring cells each from the one before it); the d1 plan,
  then the d2 plan as a second row. Knot time = from choosing it to the pay in the cargo, travel included; knot worth
  = held gain over that time (the pay plus the moat's own ore, D-328's rule).
- Bands at 32 seeds (90 % interval meets the band, leave-one-out as D-333; no verdict under 8 seeds or 10 knots freed
  a mode): knot worth / min ÷ the ring's mine worth / min 0.8–1.5; Surge ÷ Drift 0.8–1.25; shatter ≤ 10 %; median
  knot time ≤ 20 s cutting (the probe: 2.6–11.7 s, met). Expect the ratio's low side (pay worth Veil 11, Deep 16,
  vs a mid miner ~42 / min): tune `KNOT_PAY` first, then `KNOT_HP`. Then M28 ✅, VERSION minor + 1 (D-357).

## S-99b3b — The "Knot" legend row; M28 ✅ (Design 302, D-367)
- `maplegend.js`: `GLYPH.knot` draws `knotMark` (`knotview.js`) in `KNOT_EDGE`; `LEGEND` gains `['knot', 'Knot']` after
  Temper (22 kinds). `mapView.kinds` already notes 'knot' for a seen live knot (S-99b3), so the row follows the mark:
  shown while one is on the map, gone once every seen knot is freed or shattered. `allKinds()` gets it from `LEGEND`.
- `mapview.cjs` fit: portrait lines ≤ (Large text and width ≤ 320 ? 6 : 5) (D-367); add 360×640 to the sizes, both
  text sizes ≤ 5, so the exception cannot spread; the check text names 22 kinds and D-367. Every other fit rule as is.
- `knotmap.cjs`: the open map's legend has a `.lg[data-kind="knot"]` reading "Knot" while a seen knot lives, none once
  it shatters (fails on v1.21.243: no row); the header's "waits for Q-070" line goes. One screenshot at 320×568 Large.
- Then M28 ✅: VERSION minor + 1 (1.22.x, D-357), `04-Roadmap-8` M28 ✅, `02` scope line, `08-…-5` knot line.
