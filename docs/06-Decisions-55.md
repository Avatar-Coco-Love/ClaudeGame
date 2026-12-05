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

## D-361 — S-99b1 as built: the knot's mark, islet outline, tick / chime / crack, toasts, hint (Build 296, S-99b1)
- `knotview.js` holds the look; `knot.js` keeps the rules. The mark (a square and the same square at 45°) draws in the
  world layer, only once the knot's cell is explored (sticky `s.seen`), never in the terrain chunk (which ignores seen).
- KNOT_EDGE `#7fb8ff` → `#f8f8c8` pale ivory: the old blue was ΔE 13 from the Veil rock edge (tritanopia). A grid
  search found no bright hue ≥ 25 from all of Veil / Deep, the chord, the bolide and temper; ivory clears the 8
  Veil / Deep fills / edges at 28 under the four visions (colour alone), the chord (24) and ores go by shape (`loop`).
- Outline: the region is flooded with cap KNOT_LINE_MAX (2 × KNOT_ISLE = 18) and cached on the site (`s.isle`); knot.js
  clears it on any break within KNOT_LINE_MAX + 1 cells (a region ≤ 18 lies within 17). Woven rock laid later does not
  clear it (the free rule also runs on breaks only). Drawn at alpha KNOT_LINE_A 0.55 (0.4 was lost against rock edges).
- Tick rate kept in `knotview.js` on `stats.time` (testable in node), the audio throttle as a second guard. The hint:
  once a session, KNOT_HINT_S 5 s after the first hit on a seen knot. Free: `depositDone(2)`; shatter: `knotCrack()`.
- Rejected: a terrain-chunk glyph (paints unseen knots); re-flooding every frame (cost); a toast per tick (noise).

## D-362 — Knot read refined after play: tie marks replace the islet outline; a graze stays quiet (Design 297)
- Play-test: the S-99b1 outline (region ≤ 18 cells) drew 0 edges in 4 / 4 part-cut moats: a standing ring cell joins
  the knot to all the rock, so it shows only in open caves. Every correct d1 cut (probe 128 / 128) grazed the knot for
  1–2 frames, ticking 3–7 times and raising the "don't hit it" hint.
- S-99b2 becomes: tie marks on the still-solid cells of the more-cut ring (d1 or d2) once ≥ half of it is open; the
  region outline is cut; tick and hint need ≥ KNOT_WARN_S 0.08 s of straight hits. Map / Guide moves to S-99b3. S-99c
  counts the moat's own ore in knot worth and takes the probe's cut times (`07-Build-Specs-42.md`).
- Rejected: raising KNOT_LINE_MAX (any standing cell still joins the world: no size works); outlining the 3×3 / 5×5
  ring always (paints the plan before the player chose one); a knot-damage threshold for the tick (grazes repeat:
  3–7 per cut, so a sum would still fire); widening KNOT_HP (the graze is harmless; the noise was the problem).

## D-363 — S-99b2 as built: the tie ring and the graze window (Build 298)
- Ties: the ring (d1 / d2) with the larger open share wins, d1 on a draw (the tighter plan); counted once and cached
  until a break within `KNOT_NEAR`, as the free rule. The graze: hits count as straight while each lands within 1.5 dt
  of the last (a frame without one resets); several hits in one frame (arcs) count once.
- Rejected: counting ties every frame (cost, and the free rule already defines "changed"); a timer on
  `world.hit` damage (a knot-only rule belongs in `knotview.js`); both rings' ties at once (paints two plans).

## D-364 — Audit 299: knot sites reuse one temper draw; the new-Game watch acted on (Audit 299)
- Design 297 measured new Game at 256 alone at 110 / 118 ms (4× throttle), past audit 264's 110 ms "dedupe the
  repeated site draws" line. Node profile (8 seeds): `knotTaken` 3.4 ms, the largest site draw, because it ran
  `temperTaken` (vents + lairs) twice (once itself, once inside `temperSites`). `temperSites` takes an optional `tk`;
  `knotTaken` passes its own: 3.4 → 2.3 ms (bigworld alone: median 129 → 126 ms, noisy). Same sites (`knot.cjs`).
- Rejected: a cache keyed on the world (cells change after the stamps; stale draws), one shared site pass in `Game`
  (grown worlds draw on the frame world, Kiln on their own: a wider change for an audit). Left as debt in `04-…-4`.


## D-365 — S-99b3 as built: the knot on the map and in the Guide; the legend row waits (Build 300)
- Map: a seen live knot draws its loop (half size 2.5, `KNOT_EDGE`, line 1.1) at its cell; spent, none. The minimap
  cell colour becomes `KNOT_EDGE` ivory [248, 248, 200] (the D-360 blue read as nothing the knot shows in play).
  Guide: ✸ Knot after Temper, the island rule in one line, the pay range.
- Legend measured first (D-329): 22 kinds fit 5 lines normal everywhere and Large at 360 / 375 / 390, but Large at
  320×568 takes 6 (the wrap leaves "Old edge" alone; 50 px still free). Column gap 5 → 4 / 3 px and glyph gap 3 → 2
  stay at 6. D-329 asked for a Design item before the 22nd kind, and the ≤ 5 check is not loosened in a build PR, so
  the row is split off: Q-070 for Design 302; S-99b3b adds the row once it is answered.
- Rejected: loosening the ≤ 5 line check here (a Design call, D-329); renaming or reordering (D-297 / D-298);
  shipping the map mark later too (the mark is usable without a row: the Guide names it).
