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
