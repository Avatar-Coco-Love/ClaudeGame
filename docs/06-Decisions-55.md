# 06 — Decisions log, part 55

Continues `06-Decisions-54.md` (part 54 near 8 KB after D-359; same rules: supersede, never edit; list rejected
alternatives). D-360 on.

## D-360 — S-99a as built: knot sites, the island check, events, a stand-in look (Build 295, S-99a)
- Sites: `knotSitesOf(world, spires)` on the world as generated (`framed`, so a grown world's are its 160 frame's,
  shifted); clear of `bolideTaken` + the bolides + `temperTaken` (Anomalies, lairs) + the tempers by KNOT_GAP, and the
  5×5 holds none of those sites' own cells (gel, chord, vault). The Spire stamp comes after the sites are drawn, so a
  5×5 also keeps out of each Spire's 9×9 (Chebyshev ≤ SPIRE_HALF + 2 refused). 64 seeds × 160 / 256: 4 + 4 every time.
- The check is a world break listener (`destroy`, and the Weave's lay / fade), so every carver counts with no hook in
  the beam, Pulse, Arc, Echo or Burrower. A free opens the cell with `destroy` (marked broken: a reload keeps it open)
  after the site is spent, so the listener never sees it twice. Events `knot-freed` / `knot-shattered` and
  `knots.last` ({ state, key, pay }) are for S-99b1's toasts and sounds; no toast in this slice.
- A woven cell is open for the flood (spec): a ring round a woven cell frees; breaking woven rock alone never does.
- Look until S-99b1: MATERIAL fill `#10182e`, edge `#7fb8ff` (KNOT_FILL / KNOT_EDGE in `config-2.js`), minimap dot the
  same blue; b1 checks the edge with `colours.cjs` and adds the mark. `runBot` gains `knot: 'off'` (`clearKnots`), so
  older bot gates keep their numbers; S-99c's `knotrun` turns them on.
- Rejected: KNOT_NEAR ≥ KNOT_ISLE so a 9-cell chain far from the knot is seen (only reachable by carving a long
  snake inside sealed rock; the spec's 4 holds every ring and moat shape); a per-carver hook (five call sites, easy to
  miss one); a toast now (b1 owns the read, one slice each).
