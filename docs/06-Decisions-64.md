# 06 — Decisions log, part 64

Continues `06-Decisions-63.md` (part 63 at 7.9 KB after D-420; same rules: supersede, never edit; list rejected
alternatives). D-421 on.

## D-421 — A seep's wake read on load from its flood or its open spring + neighbour (Audit 344, B-165)
- `loadSeeps` sets `woke` when the saved flood has cells, or when the spring is open and a neighbour of it is open: the
  state in which the next update wakes it anyway. A flood emptied by a Weave on the spring (never saved) was read as
  never woken, so the Hallmark count dropped by one after a reload. Still no save change (D-420).
- Rejected: saving `woke` per seep now (S-105c's record is the planned save change, D-419); keeping the spring in the
  flood while sealed (changes how the flood drains and refills, B-140's ground).

## D-422 — The leaning family's unseen sites: the same glyph at HALL_DIM, on the map and the minimap (Build 345, S-105b)
- `hallDim(g, fam)` (hallmark.js) is HALL_DIM 0.35 when the world leans to `fam`, else 0; each family's `draw*Marks` then
  also draws its live unseen sites at that alpha and notes them (the legend row shows at once). One shared draw path, so
  the minimap shows them too. A seep's unseen dim mark is its dot only (no flood cells: those draw only when explored).
- Rejected: a separate outline glyph per family (five new glyphs for one read); big map only (`drawMinimap` is one path
  for both, a flag through it adds wiring in hud.js for no gain); a Hallmark-only layer drawn by hallmark.js (duplicates
  each family's glyph code).
