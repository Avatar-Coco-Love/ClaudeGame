# 09 — Implementation Log, part 27

Continues part 26 (`09-Implementation-Log-26.md`). Newest at the bottom; read the tail only.

## Session 196 — Build: S-79a, the Weave beam mode (v1.14.137, D-240)
- New `weave.js`: `castWeave` (intent cell = open cell before the ray's hit or its end; a lay per 0.25 s), `weaveRefusal`,
  `layWoven` (1 ◆ from cargo, a 25th retires the oldest), `updateWeave` (45 s), `drawWoven` (lattice, blink), `wovenBroken`.
  `T.WOVEN` 16, Research `weave` ● 45, mode `weave` (⊠) last in the cycle. `destroy` keeps a woven cell's `broken` bit.
- `weave.cjs` (8 node checks + 1 browser) in smoke; every check needs `weave.js`, so all fail on v1.14.136. `colours.cjs`:
  the woven lattice vs the 10 ring edges (cyan tints all failed Veil's edge, ΔE 18–24; 235,255,255 clears 25).
- Seen in the screenshot (1280 × 800): a hold east lays 3 cells toward the core, then "Something is in the way" (the
  core's own cell); the lattice reads as rock-like, apart from Shard ore. Range ≈ 3 cells, so most lays are at full range.
- First test draft put the wall 5 cells out, past the ray's reach, so lays landed at full range; wall moved to 3 cells.
  A cell 6 cells from the Nexus centre sits on the ring + 1 line (6.5 cells): the check uses 5.
- No save change: woven cells are not in the save (they load as open; checked).
