# 07 — Build Specs, part 25: S-80 faceted rock (D-243, D-247)

Specced in Design 202, built after M20 closes (S-79d2), before M21 opens. A look, not a system: no rule, save or
balance change. Owner's ask (session 199): rock that reads as cut crystal, as in a prism field.

## S-80 — Faceted rock, painted once per chunk
- **Where:** a new `facets.js` (terrain.js stays small), called from `paintChunk` pass 1 after the fills, before the
  Spires, gems, cracks and edges (those stay on top). Chunks are cached and repaint only when a cell in them changes, so
  per-frame cost is unchanged.
- **Shape:** a world-space lattice, one point every 2 cells (64 px); each point jittered ±35 % of the step by a hash of
  its lattice coordinates only (no seed, no `game.rng`, no state), so two chunks agree on every shared point and the
  same rock looks the same in every session. Each lattice quad splits along one diagonal chosen by the same hash.
- **Paint:** each triangle is clipped to the solid cells of the chunk (open floor and woven cells never get a facet;
  `T.WOVEN` is drawn per frame), filled with that cell's `MATERIAL` edge colour at α 0.05–0.45 by a normal from hashed
  corner heights lit from the top left, stroked at α 0.32, 1 px. Where a triangle spans two materials, each cell
  clips its own colour. Bedrock (the world's border) gets none: it stays flat, so the edge of the world reads apart.
- **Graphics:** Auto / High: facets. Low (quality 2): none, as today (a mined cell repaints its chunk: that cost
  matters most there). The neon open-air edge stays exactly on the cell edge (D-247).
- **Budget:** chunk paint median ≤ 3 ms in headless Chromium (prototype 2.7 ms vs 1.2); `tools/perf.cjs` `VP=phone`
  with 4× CPU throttle while mining: p95 frame time within +10 % of before (measure both, log in `09`).
- **Smoke (`facets.cjs`, node + browser):** the facet function is pure (same inputs, same triangles); two chunks
  sharing a border compute equal lattice points on it; a painted chunk has no facet pixel over an open cell (pixel
  sample on a dug tunnel); Low paints the same pixels as today's fill (hash of the canvas against facets off); bedrock
  none; `colours.cjs` still passes. One screenshot in the Deep and one in the Kiln, viewed. The checks fail on old code.
- Cut: a jittered neon edge, facets per frame, a hex / Voronoi grid (D-243), animated glints, facets on woven cells.

## S-79d1b — B-123 fix, Surge hunter cost back in band (Build 203 split, D-248)
- **Fix (written and proven in Build 203, not merged):** `beam.js` castBeam and pulseFoe skip a foe only when its centre
  is behind the core's centre (projection from the nose < −NOSE), and take t = max(0, t), so a foe on the core is hit at
  the nose. Check (`beam.cjs`): a foe 1 / 6 px ahead of the core's centre takes Focus and a full Pulse, one 14 px behind
  takes neither (fails on the old code).
- **Then the gate** (`huntrun --no-echo --decoy --feint --weave --seeds=16`, measured with the fix): Drift 10.1 %, Surge
  5.7 % pooled (ratio 1.78: FAIL); Surge Deep 1.6 / Shoal 5.9 / Kiln 8.8 %. Raise Surge's hunter cost only (contact
  damage: `TRACER_DMG` 8, `PINCER_DMG` 6, or the tier step), Drift untouched, until the ratio is in 0.8–1.25 with the
  floor, ceiling, Decoy and Feint lines still passing; one knob, the try-list in `09`.
- Re-read the Weave line after it (with the fix: saving Drift −7.4 %, Surge 22.2 %) into Q-052 for Design 207.
- **Build 205 (D-250): not merged.** The fix for every foe fails Lens + Burrower; hunters only + tier cap 3 + Pincer 9
  passes the 16-seed run but not the 8-seed Deep Surge floor. Design 207 re-specs this with Q-053.
