# 07 — Build Specs, part 41: M28 the Knot (Design 292, D-356)

D-355 lifted D-322's hold: M28 is gameplay while M27's e / f / g2 wait on the owner. Order (D-357): S-98c
(`07-Build-Specs-40.md`) → S-99a → S-99b1 → S-99b2 → S-99c. One PR each (D-063), each usable end to end (D-139).
Numbers in `config-2.js`, never inline. `game.js` / `render.js` near 600: a call and a draw hook there at most; logic
in a new `knot.js`, its look in `knotview.js`. All world sizes (Veil and Deep exist at 160 and 256).

**Design 292 probe** (node, 32 seeds × both sizes, ~1 900 random Veil / Deep rock cells): the 8 cells round one hold
7.4 solid (hp sum Veil 11.5, Deep 19: ~4 s / ~7 s of beam at a mid build, 2.9 dps); the 16 at distance 2 hold 13.6
(hp Veil 21.5, Deep 34). Half of random cells have an open cell within 2, so a site must be sealed. **Play-test**
(1280×720, a Veil cell, its 8 neighbours carved): the core drives the whole loop (corner assist), and the islet reads
as a lone square in a square moat: clear geometry, but plain rock, so the knot needs its own mark (S-99b1).

## S-99a — Knots: sites, the island rule, pay, shatter, save (M28, D-356)
- **Sites:** `knotSites(world, taken)` (seeded stream `'knot'`, a fresh `seededStream(seed, 'knot:' + k)` per site,
  D-025; chosen after the tempers, via `framed()`): `KNOT_COUNT` { veil: 4, deep: 4 }, the centre ≥ 3 cells inside its
  ring band, every cell within `KNOT_SEAL` 2 (Chebyshev: a 5×5) generated ROCK / DENSE / ore (never open, never another
  site's cell), ≥ `KNOT_GAP` 8 cells from every vault, Spire, Anomaly, lair, gel pocket, chord, seep, bolide, temper
  and each other, `KNOT_TRIES` 1000 a site. One cell is re-typed `T.KNOT` after `generate()`.
- **`T.KNOT`** (19): `MATERIAL` hp `KNOT_HP` 6, not ring-scaled (the bolide rule), yield none. The beam damages it like
  any cell (pillar 3); broken, the knot **shatters**: no pay, the site is spent. The Echo never targets it (not ore).
- **The island rule (intent vs realized):** after any cell within `KNOT_NEAR` 4 (Chebyshev) of a live knot is
  destroyed, by anyone (beam, Pulse, Arc, the Echo, a Burrower), flood the knot's **8-connected** solid region,
  stopping past `KNOT_ISLE` 9 cells. Solid = not EMPTY and not WOVEN (woven rock fades: it neither frees nor blocks).
  ≤ 9 cells: the knot is **freed**: it pays `KNOT_PAY` (Veil 8 ◆ + 1 ▲, Deep 10 ◆ + 2 ▲) as forced pickups at its
  cell, the cell turns EMPTY (no yield), the site is done. A ring at distance 1 (8 cells, a 1-cell islet) or 2 (16,
  a 3×3) both count: tight is cheaper but risks the knot; wide is safe and slower. Same rule in both modes.
- **Save (format + 1, upgrade step):** `knots` = a byte a site (0 live, 1 freed, 2 shattered); the cell is a world cell
  (saved with the map). An old save: a site whose 5×5 holds a carved or explored cell goes in `knotSkip` (the bolide
  rule); a grown world's inner sites come from the 160 world, skipped the same way.
- **Checks (`knot.cjs`, fails on today's code: no module):** placement (4 + 4 at 160 and 256, sealed, gaps, 64 seeds);
  a distance-1 ring frees and pays once; a distance-2 ring frees; a ring with one cell left, or joined only by a
  diagonal, does not; a woven cell in the moat neither frees nor blocks; the beam on the knot shatters it after
  `KNOT_HP` with no pay; Drift = Surge pay; a save round trip and a format-38 save (explored site → `knotSkip`).

## S-99b1 — Knot reads in play: look, the islet's outline, sound, toast
- Look: `T.KNOT` a dark fill, edge `KNOT_EDGE` (`colours.cjs` ΔE ≥ 25 vs Veil / Deep fills and edges, the ores, chord
  lime, `BOLIDE_HUE`, `TEMPER_EDGE`; else told apart by shape): an interlaced loop (two offset squares, one rotated
  45°) inside the cell, so it never reads as ore or plain rock. Crack overlay as any cell.
- The near read: while a seen knot's region is ≤ 2 × `KNOT_ISLE` cells, its island's outer edge draws a faint
  `KNOT_EDGE` outline (the player sees the islet forming and which rock still ties it); none past that (cost: the flood
  runs only on a nearby break, cached until the next one).
- Sound: a warn tick on a beam hit to the knot (≤ 1 / 0.3 s, ≤ the chord note's level), the deposit chime at the
  free, a dull crack at the shatter (`audio.cjs` ceilings). Toasts "Knot freed +n ◆ +n ▲" / "Knot shattered".
- Hint (unsaved, `hint()`): the first beam hit on a seen knot → "Knot: carve a ring round it; don't hit it".
- Checks (`knotview.cjs`): the mark draws only seen; the outline at ≤ 18 cells, none at 19; tick rate; toasts; hint.
  One screenshot 1280×720 of a half-cut moat.

## S-99b2 — Knot on the map and in the Guide
- `maplegend.js`: `GLYPH.knot` (reuse `knotMark`), `LEGEND` gains `['knot', 'Knot']` after Temper (22 kinds). Measure
  first: portrait ≤ 5 lines in both text sizes (D-329); if 22 breaks it, the legend's fit rule decides (no rename).
- A seen live knot marks the map at its cell; freed or shattered, none. Guide card (World group): the island rule in
  one line. Checks: `knotmap.cjs` (mark seen only, gone once spent, legend row), `mapview.cjs` fit, `guide.cjs`.

## S-99c — `knotrun` gate; M28 ✅
- Bot (mid build, both sizes): route to a knot, carve the distance-1 ring, each moat cell aimed along a ray that hits
  it before the knot (else from the far side); then the distance-2 variant. Bands at 32 seeds (90 % interval meets the
  band): knot worth a minute ÷ the ring's mine route 0.8–1.5; Surge ÷ Drift 0.8–1.25; the bot's shatter rate ≤ 10 %;
  median time a knot ≤ 20 s. Tune order: `KNOT_PAY`, then `KNOT_HP`. Then M28 ✅, VERSION minor + 1 (D-357).
