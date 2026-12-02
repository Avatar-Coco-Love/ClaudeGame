# 07 — Build Specs, part 32: the Pulse break mark; M24 the Seep (Design 242, D-292, D-293)

Continues `07-Build-Specs-31.md` (M23 built). Build order: S-90 → S-91a → S-91b → S-91c. One PR each (D-063), each
usable end to end (D-139). Numbers in `config.js`, never inline. `game.js` 570 / `render.js` 577 lines: a call and a
draw hook there at most; logic in `beam.js` (S-90) and a new `seep.js` (S-91); a file past 600 lines splits in that PR.

## S-90 — Pulse: the break mark (D-292)
- **Why:** a held Pulse fires at full charge (1.2 s + 0.3 s recover a shot), so a chord's 2–3 remaining cells never fit
  its 4 s (Design 242 read: 0 / 48 resolved at full charge; 34 / 48 releasing at the charge that breaks the cell; Focus
  42 / 48). The rule stands; what is missing is seeing *when* a release is enough.
- **Rule (read only, no new number in the burst):** while charging, `pulseBreaks(game)` (pure, `beam.js`) walks the
  Pulse ray as `releasePulse` would at the current charge and returns how many cells it would break (0…`PULSE_PIERCE`).
  Intent = the charge; realized = what the burst would do; the same walk, so the mark can never lie.
- **Look:** the first cell that would break gets a thin square outline in the beam colour (no blur, `R.glowPad` not
  needed); each further pierced cell a dimmer one. Under reduced motion: same, steady (it never blinks).
- **Sound:** none (the charge hum stays the only cue; an extra tick would stack with chord notes).
- **Checks (`pulse.cjs`):** `pulseBreaks` matches the cells `releasePulse` breaks at 20 charges × 3 rings (fails on
  v1.18.183: no function); a browser row at 390×844 counts the drawn marks at 0.3 / 1.0 charge. Guide's Pulse row adds
  "release when the cell is marked". The S-89c gate's bot releases on the mark (its Pulse row is re-read and logged).

## S-91a — Seeps: springs, the flood, steeped ore, save (M24, D-293)
- **Sites:** `seepSites(world, taken)` (seeded stream `'seep'`, chosen after the Chords, a fresh
  `seededStream(seed, 'seep:' + k)` per site, D-025): `SEEP_COUNT` = { veil: 3, deep: 3 } on every size, a spring cell
  d in the band and ≥ 3 inside it, ≥ `SEEP_GAP` 10 cells from every vault, Spire, gel pocket and chord centre, ≥ 2
  cells from any open cell at generation, `SEEP_TRIES` 40. The spring is one `T.EMPTY` cell; its 8 neighbours are made
  ring `T.ROCK` (never ore, so the first carve is a choice, not a gift).
- **Rule:** a spring *wakes* the first time one of its 4 neighbours is open. Then every `1 / SEEP_RATE` s (3 cells / s)
  it floods the open cell nearest the spring by 4-connected path that touches the flood (BFS order, ties by index), up to
  `SEEP_REACH` 40 cells including the spring. Volume is fixed: cells carved later join the flood only while volume
  remains, so *where you carve before it reaches* decides where the light goes (pillar 3). Rock refilled by a Weave
  (S-79a) or a re-crusted Geode cell drops out of the flood and frees its volume.
- **Steeped ore:** an ore cell (Crystal / Prism / Lumen / Tide / Calx) 4-adjacent to a flooded cell yields
  `SEEP_BONUS` +1 of its kind when it breaks (any beam, the Echo too). One rule in both modes; creatures ignore the flood.
- **Save (format + 1, upgrade step: none flooded, unwoken):** `seeps` = per site its flooded cell indices in order.
- **Checks (`seep.cjs`):** placement (6 a world, gaps, ROCK ring, same with and without the Chords' stream used);
  wake, rate, reach, order; volume freed by a Weave; steeped yield +1 and none off-flood; save round trip and an old save.

## S-91b — Seeps read: look, map, Guide, sound
- Flooded cells: a soft fill in `SEEP_HUE` (start aqua-white '#bff6ff', `colours.cjs` ΔE vs every floor and ore edge),
  the front cell brighter; steeped ore edges a thin inner line. A dormant spring: one dim dot. No light source (Beacons
  own light, Crafting).
- Map: a dot a seen spring, the flood as pale cells once seen; legend row "Seep"; Guide card (World group).
- Sound: a soft trickle while flooding (≤ the chord note's level, `audio.cjs` ceiling); a tone when the volume is used.

## S-91c — `seeprun` gate; M24 ✅
- Bot (surgebot's mine route + "carve toward the nearest seen ore from a woken spring"): steeped worth share of banked
  (report, expect 3–10 %), Surge ÷ Drift steeped worth a minute 0.8–1.25 at 32 seeds (90 % interval meets the band).
  Fails on S-91b's code if the share is 0 (the bot must find springs). Then M24 ✅, VERSION minor + 1.
- Design 247 (D-299): the bot carves lines toward seen ore (a room steeps half). Out of band: share < 3 % →
  `SEEP_BONUS` 2 once; > 10 % → `SEEP_REACH` 30. Specs past it: `07-Build-Specs-33.md` (M25).
