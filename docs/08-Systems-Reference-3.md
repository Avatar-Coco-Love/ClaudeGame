# 08 — Systems Reference, part 3

Continues `08-Systems-Reference-2.md` (part 2 neared the 8 KB cap; same rules: moved word for word from `02`, one entry
per system; update it here when the system changes). Started in Design 208 for `02` headroom.

## Hunters (M17–M19; moved from `02` in Design 208)
- M17 hunters in `game.hunters`: Tracer (S-72, `hunter.js`, `flow.js`), Pincer pair (S-73a/b, `pincer.js`), Feint (S-78a…d, D-226…D-234, `feint.js`: read, lunge, first-sight toast, map mark, kill bound; slot 'alt', a lured one still reads: S-78b2b, D-236 / D-239); Drift touch takes 24 ◆-worth, Surge kills pay no loot (S-74b1, D-201); `huntrun.mjs` gate pooled over the rings + hull debt (S-74b2a, D-203); damage tier step capped at `HUNTER_TIER_MAX` 1, take 34 (D-236), Surge kill 2 ◆ (S-74b2b1, D-205); a killed thief drops back `TRACER_RETURN` 0.85; full gate (band, floor, Drift ≤ 18 %) in smoke (S-74b2b2, D-206); Echo: same `coreField` (D-198).

## Feats (S-66; moved from `02` in Build 223)
- Feats (S-66a/b, D-216/217, `feats.js`): Nexus tab list, toast once, ending row; 160 = 4. S-67 (D-222): Charted per size, `featrun.mjs`. S-68 (D-223): a dot per feat on the outer Nexus ring.

## Gel beads (S-87b, D-273)
- `gel.js`: 6 beads a pocket (seeded spots), touch → 1 ▲ into cargo with room; 1 regrows / 120 s of play (≤ 0.1 s a frame); saved `gel: [[count, timer], …]` (format 31).

## The Ripple (S-87c, D-274)
- `ripple.js`: one a pocket under the gel (rings only). Surge: tell 0.6 s → lunge 16 → surfaced 2.5 s, hp 5, beamable. Drift: flees to the far cell, surfaces 1.5 s, touch tags. Either: pocket full + 3 ▲, gone 300 s of play; saved as the third `gel` number (format 32).

## Gel (S-87a, D-271; moved from `02` in Build 235)
- `gel.js`: 4 Deep pockets, `world.gel` over `T.EMPTY`; cling scales accel / step, `beamRange()` / `coreLight()` × 0.6; `gelSkip` saved. Beads (S-87b, D-273): 6 a pocket, touch = 1 ▲, regrow 120 s of play. Ripple (S-87c, D-274, `ripple.js`; S-87c2, D-276: wounds last). Gate: `gelrun` (D-278).

## Geode (S-88a/b, D-282…284; moved from `02` in Build 235)
- `geode.js`: ⬢ ●2 ▲4 ◆20, grows ROCK beside it into ore, 3 worth / min (own ring, B-136; a diagonal only beside open floor, B-138); mined, re-crusts. S-88c gate `geoderun` (D-285). S-88b: map mark (filled hexagon, ore colour, dim until grown), legend row, Guide Craft card, chime, "Geode grew" toast after a deposit (≤ 1 / min).

## Chords (S-89a, D-286 / D-288, `chord.js`)
- `chordSites(world, spires)`: 6 Veil + 6 Deep (stream 'chord'), centre ≥ 3 cells inside the band, ≥ 8 from vaults,
  Spires, gel centres and each other; 3–4 `T.CHORD` cells on the distance-2 ring ('chord:' + k), generated ROCK / DENSE only.
- First break opens 4 s of play; all broken → `CHORD_PAY` a cell forced at the last one; lapse → standing cells ROCK.
  A cell unhit 1 s heals at its hp a second. Saved `chords` (0 / 1 / 2, an open window as 2) and `chordSkip` (D-023).
- Read (S-89b, D-290): `drawChords` (render, after Geodes) insets each standing cell at `chordAlpha` (one clock, 0.6–1
  over 1.6 s; window: 4 Hz blink + a draining arc; reduced motion: still, no blink). Audio `chordNote(k)` / `chordResolve(n)`
  / `chordSilence()`, C5 E5 G5 D6. Map: `drawChordMarks` triad once a cell is explored (`s.seen`), live only; legend Chord.
- Gate (S-89c, D-291): `tools/chordrun.mjs`, cell hp `CHORD_HP` 0.55 (= rock) × hpMul; `tests/chord.cjs` reads it in smoke.

## Seeps (S-91a, D-293 / D-296, `seep.js`)
- 3 Veil + 3 Deep springs ('seep' stream), a T.EMPTY cell in a ring of T.ROCK, 5×5 natural rock at generation, ≥ 10 from
  vaults / Spires / gel / chords. An open 4-neighbour wakes it; 3 cells / s by BFS through the flood (ties by index), ≤ 40.
- `world.seep` (site + 1) marks flooded cells; solid ones drop out. Steeped ore (4-adjacent) +`SEEP_BONUS` 2 (D-301) in `onCellBroken`.
  Saved `seeps` (flood in order) and `seepSkip` (D-023).
- Read (S-91b, D-297, `seepview.js`): flood fill `SEEP_HUE` #c8f8c0 at 0.2 (front × 2 while < 40), steeped ore a 1 px
  inner line, a dormant spring a dim dot; map: seen 3×3 → dot + explored flood cells pale, legend "Seep"; Guide row
  after Chord; `seepDrip` a cell flooded while the core is ≤ `SEEP_HEAR` 14 cells, `seepFull` at 40.

## Bolides (S-92a, D-300 / D-308, `bolide.js`, numbers in `config-2.js`)
- 2 Veil + 2 Deep sites ('bolide:' + k a site, after the Seeps, `framed()`): a 3×3 pocket stamped open, the bolide (r 0.7
  cell) at its centre. Touch latches; a damped spring pulls it 1.5 cells behind the core (`moveBody`, no assist: 2-wide
  roads); thrust × 0.8; past 3 cells the core is held. Centre in the Nexus ring banks 6 ◆ + 1 ▲ (Veil) / 9 ◆ + 2 ▲
  (Deep) once (S-92c, D-313). Death unlatches. Saved `bolides` [state, x, y] + `bolideSkip`; bots run without them
  (`bolide: 'off'`) except the gate `tools/bolidrun.mjs` (2×2-block road A*, tow, held-press carve; `bolide.cjs`).
- Read (S-92b, D-310, `bolideview.js`): `BOLIDE_HUE` hexagon, double outline, 3 facet lines, turns while towed (not
  under reduced motion); line brighter taut. Shown once a ring-of-16 cell is open + explored (`bolideSeen`, sticky).
  Map: hexagon + dot ("Bolide"). Hum while towing, knock on going taut, `depositDone` + toast at banking; Guide row.

## Grow (S-93a, D-302 / D-304, `grow.js`, `growui.js`)
- A grown world: `size` 256, `frame` 160 (saved); `world.inner` the 160 world at +48 cells (cells bar its old border,
  rings), outer terrain / rings / ores and 4 outer vaults off the square. Inner-ring sites via `framed()`; Shoal / Kiln
  content from the grown world. `growSave` shifts every coordinate (`SHIFTED` / `FREE` lists); title button on a 160 save.
- S-93b (D-306): toast "The edge has opened" on the grow (unsaved); the big map's dashed old square (`drawOldEdge`) +
  legend row "Old edge" when the line crosses the window; Guide Menu line. `start()` sets `game` only once drawn (D-307).
- S-94a Temper (D-312 / D-315, `temper.js`, `config-2.js`): 6 veins in a Kiln (≥ r0 + 3), 4–6 `T.TEMPER` cells (hp 2.4,
  flat); `world.hitMul` × 0 below `game.heat` 0.5 (any beam), the hit still heats; last cell: 1 ⬟ + 8 ◆ forced pickups (S-94c, D-328),
  `notify('temper')`. Saved `tempers` (cells left, 0 paid), `temperSkip` (37 → 38). Tools: `clearTempers`.
  S-94b1 (D-316, `temperview.js`): cross-hatch (terrain pass 2); ≤ `TEMPER_NEAR` 6 cells of a seen vein the heat arc ticks at
  3 / 9 o'clock and, heat ≥ 0.5, standing cells get a `TEMPER_LIT` outline (pulse 1.6 s, steady reduced); cold spark grey.
- S-95 place picker (D-317 / D-319, `craft.js` `otherCarried` / `pickPlace`): a carried Craft row's "Place this next" sets
  `craft.last` (crafting / pick-up still do); `#place-more` on the place button lists the other carried glyphs (10 px, none
  while it is a pick-up). Guide Craft cards Beacon / Relay lit once affordable or once anything was placed.
- S-96b Feedback (D-325 / D-336): `errlog.js` keeps the last 10 errors (≤ 300 chars, memory only); `feedback.js` builds
  the issue (label `feedback`, ≤ 7000 chars: errors trimmed, then details, never the text); `feedbackui.js` the form,
  draft `lumencore.feedbackDraft`, opened from About or the Guide's last card. `FEEDBACK_EMAIL` '' hides Email (Q-068).
