# 07 — Build Specs, part 50: M34 the Hallmark, S-105a…d (Design 342, D-418 / D-419)

One PR each (D-063), each usable end to end (D-139), ≤ 1 new module and ≤ 1 new player-facing read each (D-404).
`main.js` (588), `render.js` (588), `config.js` (590), `game.js` (567) near 600: no new lines in `game.js` /
`render.js`; ≤ 3 in `main.js` (wiring only); logic in `hallmark.js`, numbers in `config-2.js` (`HALL_*`). Run: a →
Audit 344 → b → c → Design 347 → d1 → Audit 349 → d2 (5 slices + 3 rotation sessions to M34 ✅ → v1.28).

**The rule (D-419).** A leaning world (not Plain) has one Hallmark: every site of its doubled family spent *well*:
knots freed, chords resolved, seams cut clean, seeps woken, bolides banked. A knot shattered, a chord silenced or a
seam snapped loses it for that world for good (seeps and bolides cannot be lost, only left). Pays nothing (the sites
already pay). One rule in Drift and Surge. Sites count only if not in the save's skip list (D-023; a fresh or grown
leaning world has none). A bolide's `on` turns false when banked: count it by `state`, not `on`.

### S-105a — the rule, counted, told
- `hallmark.js`: `hallmark(game)` → `null` (Plain) or `{ fam, done, of, lost }`, counted from the family's site states
  on demand (no new state, no save change). `HALL_FAMS` in `config-2.js` maps family → [done state, lost state | null].
- Reads: the map legend's leaning line gains the count: "Leaning: Grained · Hallmark 3 / 12", "· Hallmark lost", or
  "· Hallmarked ✓". On the event that makes it (the existing `knot-*`, `chord`, `seam-*`, `bolide` notifies, a seep's
  wake) one toast: "Hallmark: every seam cut clean" / "Hallmark lost: a seam snapped". Each at most once a world (a
  reload of a done or lost world toasts nothing: derive "was" from the count before the event).
- Checks (`hallmark.cjs`, Node): per leaning a seeded world, every site spent well → done = of, not lost; one spent
  badly → lost and stays lost after a save round trip; Plain → null; a format-43 save loads with the same count.
  Browser: legend line at 320 × 568 Large fits on one or two lines, no overflow. Toast once (fails on old code).

### S-105b — the family on the map
- In a leaning world the map draws every live site of its family, seen or not: seen ones as today, unseen ones as a
  dim outline of the same glyph (alpha `HALL_DIM` 0.35), so the Hallmark is a route to plan, not a hunt for the last
  one. Spent sites draw as today (none). Legend row unchanged (same kind). Plain worlds unchanged (byte-identical
  draw calls: a check counts them).
- Checks: a Heavy world's map marks all 8 bolides from the start; a Plain world marks none unseen; screenshot viewed.

### S-105c — the Ledger keeps it
- At the Ending, the cycle record gains `hall: true` when the world was hallmarked (absent = false). Save format 44
  (`records.cycles[n].hall`), upgrade step: none needed beyond the format number (absent reads false); a format-43
  save keeps its records. `cleanCycles` keeps `hall` only when it is `true`.
- Reads: the Cycles sheet's row for that cycle shows "✓ Hallmark"; the chooser card of a leaning hallmarked in any
  past cycle shows a small ✓ after its name (the card's text and its ≥ 44 px height unchanged at 320 × 568 Large).
- Checks: round trip, old save, chooser and sheet at 320 × 568 Large (fails on old code: no `hall`).

### S-105d — `hallrun`, refined in Design 347 (D-424): two slices
Probe (Design 347, 4 seeds × 2 modes × 40 min, the gate routes as they are): they mine one ring and take only sites
seen within DETOUR, so they never spend a whole family: bolides 4–6 / 8, seeps 6–8 / 12, chords 10–17 / 24, knots
8–13 / 16 (1 shatter in 2 of 16 runs), seams 6–9 / 12. Nearest-neighbour tour Nexus → every site: 390–630 cells
(bolides 800, there and back), so ~40 min looks reachable, but only with a tour layer.
- ✅ **d1 `tools/hallrun.mjs` (report only) + Guide row** (Build 348, D-425: a `tour` option on each tool). A tour layer over each family's own spend step (knotrun's ring
  cut, chordrun's strike, seeprun's carve, bolidrun's tow, seamrun's cut; import them, no copies): from a mid build,
  after a Nexus bank, go to the nearest unspent site of the family, any ring (its position is fair: the map shows it
  dim, S-105b), Relay as knotrun's pad when the site is past the Veil; stop when none is left or at 60 min. Prints per
  leaning and mode: spent / of (well, badly), minutes to the last spend, Surge ÷ Drift. `--lean=<key>`, `--seeds`.
  Guide row under Leanings: "Hallmark: every one of the leaning's sites, spent well". No smoke gate yet.
- ✅ **d2 the gate, M34 ✅ → v1.28** (Build 350, D-426). 16 seeds × 2 modes, odd seeds 160 / even 256, prestarted in `gates.cjs`. Pass a
  leaning and mode: every site *spent* (well or badly) on ≥ 15 / 16 seeds (reachable); the bad-spend share of all
  spends ≤ 10 % (the family gates' own bound: a bot's slip is skill, not reach); median minutes to the last spend ≤
  `HALL_GATE_MIN` 40; Surge ÷ Drift 0.9–1.1 (90 % interval meets it). A leaning past 40 min on time only gets the Plain
  count as its `need` in `HALL_FAMS` (hallmark.js then asks need of the family, not all), logged as a D-xxx, never a
  looser bound. `MINOR_NAMES` 1.28 = M34. D-425: the tour strikes chords with Focus (Wide silenced 31 / 48); median last
  spend 2–10 min at 4 seeds, so the 40-min bound has room.
- Cut (D-418 / D-419): a Plain-world Hallmark (Q-078), pay or unlocks for it, a seventh feat, redeeming a lost one,
  a timer, per-ring Hallmarks.
