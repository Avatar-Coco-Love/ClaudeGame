# 07 — Build Specs, part 33: M25 the Bolide (Design 247, D-300)

Continues `07-Build-Specs-32.md` (S-91c closes M24 first; D-181). Build order: S-92a → S-92b → S-92c. One PR each
(D-063), each usable end to end (D-139). Numbers in `config.js` (586 lines: the Bolide's block may start
`config-2.js` if it would pass 600), never inline. `game.js` 575 / `render.js` 581: a call and a draw hook there at
most; logic in a new `bolide.js`, its look in `bolideview.js`.

## S-92a — Bolides: sites, free, tow, bank, save (M25, D-300)
- **Sites:** `bolideSites(world, taken)` (seeded stream `'bolide'`, chosen after the Seeps, a fresh
  `seededStream(seed, 'bolide:' + k)` per site, D-025): `BOLIDE_COUNT` { veil: 2, deep: 2 } on every size, centre d in
  the ring band and ≥ 4 inside it, ≥ `BOLIDE_GAP` 10 cells from every vault, Spire, gel pocket, chord centre, spring
  and each other, the 5×5 round it natural rock / ore as generated, `BOLIDE_TRIES` 200. The game stamps the 3×3 open
  (a sealed pocket; its ring of 16 stays as generated) and the bolide rests at the centre.
- **The body:** a circle `BOLIDE_R` 0.7 cell, moved by `body.js` `moveBody` (axis-separated, no corner assist), so it
  never passes a 1-wide gap: a road home must be 2 wide. Gel acts on it as on the core (one rule); creatures, bolts,
  the Echo and the Weave ignore it (the Weave never lays a cell it overlaps, as B-122).
- **Tow (intent vs realized):** the core latches it on touch (centres ≤ `PLAYER_R` + `BOLIDE_R` + 2 px). Then each
  frame it springs toward the point `BOLIDE_LINE` 1.5 cells behind the core along the line (`BOLIDE_K`, damped), and
  the core's thrust is × `BOLIDE_DRAG` 0.8. Past `BOLIDE_TAUT` 3 cells the core's velocity away from it is removed
  (held: the snag shows in the core's own motion). Only one at a time; touching a second does nothing.
- **Bank / lose:** its centre inside `NEXUS_RADIUS` banks `BOLIDE_PAY` (Veil 30 ◆ + 6 ▲, Deep 40 ◆ + 12 ▲; gate
  tunes: S-92c set 6 + 1 / 9 + 2, D-313) to the bank, once; the site is spent. The core falling unlatches it where it is (both modes); touch relatches.
- **Save (format + 1, upgrade step):** `bolides` = per site [state (0 resting, 1 banked), x, y in cells to 0.01];
  latched is not saved (it rests where it was). An old save: a site whose 3×3 was explored goes in `bolideSkip`
  (as `chordSkip` / `seepSkip`), the rest load resting at their centres.
- **Checks (`bolide.cjs`):** placement (4 a world, gaps, rings, 64 seeds × both sizes, stable with and without the
  Seeps' stream); latch on touch; a 1-wide gap stops it, a 2-wide one passes; taut holds the core; drag; bank once at
  the Nexus, Drift = Surge pay; death unlatches; Weave skips it; save round trip and an old save. Fails on v1.18.188.

## S-92b — Bolides read: look, map, Guide, sound
- Look: a hexagon `BOLIDE_R` with a double outline and three inner facet lines in `BOLIDE_HUE` (`colours.cjs` ΔE vs
  every floor, ore edge, `SEEP_HUE` and `CHORD_EDGE`), a slow turn while towed. The line: a thin stroke core → bolide,
  brighter when taut. Resting in a sealed pocket it is unseen (found by carving, like a vault). Reduced motion: no turn.
- Map: a mark no other legend glyph uses (outlined hexagon with a centre dot; `mapview.cjs` checks distinct
  glyphs), once its pocket is seen; legend row "Bolide" (19 kinds: normal text 4 lines, Large ≤ 5 at 320, D-298).
- Guide card (World group). Toast "Bolide banked +n ◆ +n ▲". Sound: a low hum while towing (≤ the chord note's
  level, `audio.cjs` ceiling), a soft knock when it goes taut (≤ 1 / s), the bank chime at banking.
- Checks: draw counts (hexagon + line, taut brighter), map mark only once seen, legend row, Guide row, audio levels.

## S-92c — `bolidrun` gate; M25 ✅
- Bot (surgebot's route + "carve a 2-wide road from the nearest seen bolide to the nearest open 2-wide path home, then
  tow"): bolide worth a minute of towing ÷ the mine route's worth a minute at the same build 0.8–1.5 (worth the trip,
  not a farm); Surge ÷ Drift bolide worth a minute 0.8–1.25 at 32 seeds (90 % interval meets the band). Tune order if
  it misses: `BOLIDE_PAY`, then `BOLIDE_DRAG`. Fails on S-92b's code if no bolide banks. Then M25 ✅, VERSION minor + 1.
- Play-test (Design 257, D-311): a 2-wide L road whose arms only overlap (a notched corner: the core fits, the bolide
  does not) holds the tow taut for good; with the full 2×2 corner open, a Veil bolide 41 cells out banked in 12 s of
  keyboard towing. So the bot carves each turn as a full 2×2 square (never a notched corner) and, if held taut 3 s,
  carves the cell the bolide presses on (what a player does). Report holds a run; a run with one still held at
  60 s counts as a miss (no drop key, Q-062). Distances (32 seeds × both sizes): Veil 28–44 cells, Deep 52–76.
