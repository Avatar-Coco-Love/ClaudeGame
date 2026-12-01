# 06 — Decisions log, part 42

Continues `06-Decisions-41.md` (part 41 neared the 8 KB cap at D-273; same rules: supersede, never edit; list rejected
alternatives). D-274 on.

## D-274 — S-87c as built: the Ripple moves cell to cell, one reward for kill or tag (Build 226)
- `ripple.js`: one Ripple a stamped pocket (starts at the cell nearest the site centre, seed-only). It moves along a BFS
  route over 4-neighbour gel cells of its own pocket, starting from the cell under it, so every segment stays in two
  adjacent gel cells: it can never leave the gel (600 s × 8 seeds × 4 checked). A lunge stops at the gel's edge.
- Unspecified numbers, chosen here (config): Drift flee `RIPPLE_FLEE` 150 px/s, the "far side" = the pocket cell
  farthest from the core; the re-arm wait after a dive `RIPPLE_COOL_S` 4 s in both modes; body `RIPPLE_R` 9 px.
- Surfaced in Surge only, it joins `beamFoes` (beam, Arc, Echo Defend); `ward.js` skips `f.ripple`. A mode switch or a
  death sends every live Ripple under (cooling). The Ending pauses them. Rings and the surfaced lens draw over the dark.
- Tell cue `audio.rippleTell()`: no hunter cue exists to compare with, so it is held to the vent tell's ceiling
  (peak ≤ -28 dBFS, < 1 % > 2 kHz, loud ≤ 0.5 s). Save format 32: `gel` entries `[count, timer, rippleBack]`; upgrade: 0.
- Rejected: free-floating movement with a gel test per step (it can slide along a concave edge and stall), saving the
  Ripple's position (it is seed-placed and wanders; only the back timer matters), a Ward hitting it (spec: it is under).
