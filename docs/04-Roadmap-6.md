# 04 — Roadmap, part 6: M20 on

Continues `04-Roadmap-5.md` (M16–M19). One milestone closes its loop before the next starts (D-181). VERSION: M20 → 1.15.
Debt lives in `04-Roadmap-4.md`.

## Before M20
- ~~**S-78b2b**~~ built (Build 195, v1.14.136, D-236 / D-239): slot 'alt' default, 16-seed gate run, `TRACER_TAKE` 34,
  a lured Feint still reads, `DECOY_HOLD_S` 3.

## M20 — The Weave: the beam lays short-lived rock (D-237, `07-Build-Specs-24.md`) → v1.15
- ~~**S-79a**~~ built (Build 196, v1.14.137, D-240). Research `weave` ● 45: a beam mode that lays `T.WOVEN` cells (1 ◆ carried each, 45 s, ≤ 24, unsaved, not in the Nexus ring).
- ~~**S-79b**~~ built (Build 198, v1.14.139, D-242): a sealed hunter waits at the wall (B-120), a lay waits for the aim (B-121); `weaveseal.cjs`.
- ~~**S-79c**~~ built (Build 201, v1.14.142, D-245): `huntrun --weave` report. 16 seeds: Drift saving 20 %, Surge −2 % (Kiln Surge
  worse), floor + sealed arrivals ok; `WEAVE_LIFE_S` 30 / 60 tried, neither in band (Q-052).
- ~~**S-79d1**~~ built (Build 203, v1.14.144, D-248): `huntrun --why` (+ `--seed=k`). Cause: B-123, a foe on the core is unbeamable
  (half of Shoal / Kiln Surge contacts are pins); its fix drops Surge's hunter cost out of band, so it is split out.
- **S-79d1b** B-123 fix + Surge retune: measured, not merged (Build 205, D-250). Fixed for every foe it breaks the Lens and
  Burrower gates; fixed for hunters only, with tier cap 3 + Pincer 9, the 16-seed hunter gate passes but the 8-seed Deep
  Surge floor fails (−1.7…−6.3 %) under every knob. Design 207 (Q-053) re-specs it.
- **S-79d2** the Weave bounds join smoke on the hunter gate run, once Q-052 (Design 207) brings Surge's saving in band. **M20 done → v1.15.**
- Cut (D-237): permanent rock, a Crafting wall, an Echo that weaves, Weave upgrades, a second woven kind, a fourth hunter.

## After M20: owner ideas (session 199, D-243)
- **S-80 faceted rock** (specced Design 202, `07-Build-Specs-25.md`, D-247; visual, one Build; owner's reference image): rock is painted as cut crystal facets, as in a
  prism field. Prototype measured (not merged): a world-space lattice, 2 cells per unit, corners jittered ±35 %, one
  diagonal per quad by hash, clipped to solid cells, each facet lit by a vertex-height normal (fill α 0.05–0.45, edge α
  0.32), drawn in `paintChunk` before the gems. Chunk paint 1.2 → 2.7 ms in headless Chromium; per-frame cost unchanged
  (chunks are cached and repaint only on a mined cell). Spec it in Design 202: bedrock look, Low graphics, `perf.cjs`
  under 4× CPU while mining, colour-blind pairs still read. Owner asked for non-square mineables too: the grid stays
  square (raycast, collision, flow fields, saves all assume it); the open-air neon edge may follow a jittered facet line
  (≤ 6 px off the cell edge, collision unchanged), so walls read as cut stone. A hex / Voronoi grid: rejected (D-243).
- **M21 candidate: the Gel** (Q-051): pockets of glowing gel in the deep rings. The beam can't cut it; you push through
  (drag on realized velocity, intent untouched), beam range and light shrink inside, it clings a few seconds after.
  Suspended crystals gathered by moving through (the first income not mined), one creature seen only by its ripples
  (a Surge ambush, a Drift tracking puzzle, same reward). Must cost and pay for real, unlike the cut Current Anchor (D-134).
