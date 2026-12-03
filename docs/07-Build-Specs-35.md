# 07 — Build Specs, part 35: M26 Temper (Design 257, D-312)

Continues `07-Build-Specs-33.md` (S-92c closes M25 first; D-181). Build order: S-94a → S-94b → S-94c. One PR each
(D-063), each usable end to end (D-139). Numbers in `config-2.js`, never inline. `game.js` / `render.js` near 600:
a call and a draw hook there at most; logic in a new `temper.js`, its look in `temperview.js`. 256 worlds only (the
Kiln is a 256 / grown ring; a 160 world has none, Q-064). Basis (`config.js`, session 257): beam heat 0 → 1 in
`KILN_HEAT_S` 8 s of Kiln mining, cools 0.25 / s, overheat at 1 = beam off 1.2 s then heat 0.25; a vent flare + 0.4.

## S-94a — Temper veins: sites, the heat key, pay, save (M26, D-312)
- **Sites:** `temperSites(world, taken)` (seeded stream `'temper'`, a fresh `seededStream(seed, 'temper:' + k)` per
  site, D-025; chosen after the bolides, via `framed()` so a grown world gets them): `TEMPER_COUNT` 6, in the Kiln
  band (d ≥ Kiln r0 + 3, corners count), ≥ `TEMPER_GAP` 10 cells from every vault, Spire, Anomaly, boss site, bolide
  and each other, ≥ 3 cells from a vent, `TEMPER_TRIES` 1000. A vein: 4–6 `T.TEMPER` cells grown as a 4-connected
  blob from the centre (as chords), re-typed after `generate()`; the cells round it stay as generated.
- **The rule (intent vs realized):** a `T.TEMPER` cell takes beam damage only while the core's heat ≥ `TEMPER_HEAT`
  0.5; below it the beam hits and does nothing (no crack, a dull hit). Hp `TEMPER_HP` 2.4 (not ring-scaled, the bolide
  rule), so a mid build breaks a cell in ~1 s. Beam on temper counts as Kiln rock for heat, so the window closes:
  from 0.5 the player has ~4 s of beam before overheat drops the heat to 0.25, below the key. Heat Sinks slow the climb
  (× 0.4, unchanged): near a Sink a vein is slower to open but the window lasts longer. Same rule in both modes.
- **Pay:** each broken cell drops nothing; the vein's last cell pays `TEMPER_PAY` 24 ⬟ + 20 ◆ to cargo as pickups at
  the vein's centre (worth ≈ a Calx cluster: a find, not a farm; S-94c tunes). A cell left half-broken keeps its
  damage (as any rock) but does not regrow; no timer (unlike the Chord: the heat window is the clock).
- **Save (format + 1, upgrade step):** `tempers` = per site [cells left]; the cells are world cells (saved as the map is).
  An old 256 save: a site whose cells were already carved or explored goes in `temperSkip`; a grown world places them
  on the grow (none in the old square, which has no Kiln).
- **Checks (`temper.cjs`):** placement (6 a 256 world, gaps, Kiln only, none at 160, 64 seeds); below 0.5 no damage,
  at 0.5 damage; heat rises while cutting it; overheat stops it; the last cell pays once, Drift = Surge; save round trip
  and an old save; a grown world gets them outside the square. Fails on v1.20.x before this (no module).

## S-94b — Temper reads: look, the key on the heat arc, map, Guide, sound
Split (D-316): **b1** ✅ look, lit, arc ticks, dull spark (`temperview.js`, `temperview.cjs`); **b2** ✅ map / legend / Guide / sound (D-321).
- Look: `T.TEMPER` fill a dark ember, edge `TEMPER_EDGE` (`colours.cjs` ΔE ≥ 25 vs every Kiln fill / edge, Calx,
  `BOLIDE_HUE`; else told apart by shape: a cross-hatch, as `hexline`). Lit (edge brighter, slow pulse) while the
  core's heat ≥ 0.5 and the core is ≤ 6 cells away: the player sees the key turn. Reduced motion: no pulse.
- Heat arc: a tick at 0.5 on the existing arc (`KILN_ARC_FROM` 0.3 already shows it from 0.3), only within 6 cells of
  a seen vein. A beam on cold temper: a dull spark, not the crack.
- Map: a glyph no other legend kind uses once seen (`bolidemap.cjs`'s distinct-glyph check extended); legend row
  "Temper" (21 kinds: normal ≤ 4 lines, Large ≤ 5 at 320, D-298, or the legend splits). Guide card (World group).
- Sound: a dull tick on cold temper (≤ 1 / 0.3 s, ≤ the chord note's level), a bright ring as the key turns (once per
  crossing 0.5 upward), the deposit chime at the pay. `audio.cjs` ceilings. Toast "Temper broken +n ⬟ +n ◆".
- Checks: draw (lit only hot + near), tick on the arc only near a seen vein, map / legend / Guide rows, audio levels.
- Design 262 (D-318): beaming the vein itself opens it (a cold hit heats, D-315), so the cold first ~4 s reads as
  "broken". Add a hint line (unsaved, `hint()`): near a seen vein, cold, beam on it → "Temper: keep the beam on it
  until the heat arc passes the tick" (touch and desktop alike). The ring as the key turns is the main sound cue.

## S-94c ✅ — `temperrun` gate; M26 ✅ (Build 267, D-328: pay cut to 1 ⬟ + 8 ◆)
- Bot (a 256 world, the Kiln reached at a mid-late build, Heat Sinks off): hold the beam on the vein's nearest
  standing cell (it warms itself, D-318); an attempt = one climb to the key, ended by overheat or the last cell. Bands: vein worth a minute ÷ the Kiln mine route's worth a minute 0.8–1.5; Surge ÷
  Drift 0.8–1.25 at 32 seeds (90 % interval meets the band); median attempts a vein ≤ 3 (the window is learnable,
  not a wall). Tune order: `TEMPER_HP`, then `TEMPER_HEAT`, then `TEMPER_PAY`. Then M26 ✅, VERSION minor + 1 (v1.21).
- Design 262 probe (node, all upgrades at one level, parked 1.5 cells off, 4 seeds × 3 veins): key at 4.0 s from cold;
  level 2: 11 / 12 cleared, median 13.6 s, 1 overheat a vein; level 4: 12 / 12, 11.6 s, 0–1; level 0: 4 / 12 in 60 s
  (a base build in the Kiln is not the target). Band added: a mid build clears a vein in ≤ 20 s median.

## S-94d — Temper's map legend row (Design 268, D-329; closes Q-066; no gameplay)
- `maplegend.js`: `GLYPH.temper` draws the map's mark (reuse `temperMark` from `temperview.js`, as `bolideMark`);
  `LEGEND` gains `['temper', 'Temper']` after `['bolide', 'Bolide']`; `allKinds()` then lists 21.
- `mapview.cjs` legend fit: portrait ≤ 5 lines in both text sizes (D-329; was 4 normal), every other fit check
  unchanged; its name says 21 kinds. `tempermap.cjs`: a seen live vein lists "Temper" in the legend, a paid one does
  not (fails on the old code: no row). Drop the "no legend row yet" note in the tempermap header.
- One 320×568 screenshot of the full legend (5 lines). Patch version, no save change.
