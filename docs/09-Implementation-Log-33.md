# 09 — Implementation Log, part 33

Continues `09-Implementation-Log-32.md`; sessions 236–238 archived in audit 244 (`archive/2026-12-02-09-sessions-234-238.md`). Newest last.

## Session 239 — Audit: chords vs every cell writer, D-288 bounded, 09 / 05 archive (v1.17.180, D-289)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `chord.js` (sites, shape, window, heal,
  save / settle, `clearChords`), every writer of `world.cells` (rift pockets need ROCK / DENSE, lairs are Shoal / Kiln,
  Lock is outer vaults, Weave lays on EMPTY, Geodes grow ROCK only, gel carves first), the 33 → 34 upgrade (same world
  as the Game builds), New Cycle (fresh game), `geoderun.mjs`. No bug found; no debt carried twice (D-144).
- Measured: Wake lanes touch 42 / 1536 chord sites, none wholly (D-288's accepted cost). New `chord.cjs` row bounds it
  (≤ 5 % / ≤ 1 %); a guard, not a fix, so it passes on v1.17.179 too. Geode lair-refund watch closed (unreachable).
- Archived 09 sessions 229–233 and 05 v1.15.161–170 word for word. B-137 not seen since 235 (watch).
- Workflow review: too little: D-288 took a side effect on without its rate. Too much: none. Rule in D-289.

## Session 240 — Build: S-89b Chords read (v1.17.181, D-290)
- `chord.js`: `chordAlpha` / `drawChords` (pulse, blink, countdown arc), `drawChordMarks` + `triad` (map, legend);
  sounds in `audio.js`; Guide row (`guide.js`, CSS `.g-chord`). New `tests/chordmap.cjs` (6 checks), rows in `audio.cjs`,
  `guide.cjs`; `mapview.cjs`'s fit row failed with Chord added (5 lines at 320 Large) until D-290's legend fix.
- Observed: resolve peak -30.4, note -33.6, thud -32.9 dBFS (pickup -27.6). Screenshot 390×844 viewed: window arcs
  read clearly around the standing cells. No new bugs. Smoke 900 / 900 on the second run; the first failed only the
  `bigworld` d 100 / d 30 draw ratio (1.64×) in a 1044 s loaded run; alone it read 0.90× / 1.02× (watch).

## Session 241 — Build: S-89c Chord gate; M23 ✅ (v1.18.182, D-291)
- New `tools/chordrun.mjs`: `solvable()` (64 seeds × both sizes, 1536 sites) + the bot (32 seeds × 20 min × 2 modes,
  ~70 s); in smoke via `gates.cjs` SMOKE and a `chord.cjs` row (fails on v1.17.181: no tool; and at `CHORD_HP` 0.7).
- Observed: at 0.7 solvable FAIL (92.3 %), fair already ok (0.930). Tuned `CHORD_HP` 0.55 (D-291). Bot: 0 deaths,
  0 stuck; ~150 struck a mode, 66–72 % resolved; Pulse resolves least (26 / 89), Arc / Focus nearly all.
- First bot cut carved all 8 distance-1 cells even after a Pulse pierce opened the window (every Pulse try silenced);
  fixed in the bot (strike first once open). No game bugs found.

## Session 242 — Design: M23 play-test, Pulse weighed, M24 the Seep (v1.18.183, D-292, D-293)
- Real-mouse play-test (Playwright 390×844, `?dev` New World, a Deep chord, inner ring carved, Drift and Surge, Focus
  and Pulse): the lime cells and the draining arc read in both modes; Pulse held to full silenced every time.
- Perfect-hands sim (12 seeds × Veil L0 / L4, Deep L2 / L4): Pulse at full charge 0 / 48 resolved (it fires itself at
  1.2 s), released at the breaking charge 34 / 48, Focus 42 / 48. D-292: rule stands, S-90 marks the breaking release.
- M24 = the Seep (D-293), specs S-90, S-91a…c in `07-Build-Specs-32.md`; Q-061 opened. `06-Decisions-45.md` started.
- Observed: in the dark Deep at Radiance 0 a carved site is near-invisible beyond the core's light (expected; no bug).

## Session 243 — Build: S-90 Pulse break mark (v1.18.184, D-294)
- `beam.js`: one `pulseWalk` (live / dry); `pulseMarks`, `pulseBreaks`, `drawPulseMarks`; `world.raycast` takes an
  optional `skip` Set. `render.js` calls the draw in `drawPulse` and keeps `renderer.pulseMarks` (count drawn).
- Checks (`pulse.cjs`): dry = live at 20 charges × Hearth / Veil / Deep on a mixed line, 0…3 cells seen, the read
  changes nothing (fails on v1.18.183: no function); 390×844 drawn marks 0 at 0.3 charge, 2 at full.
- Guide Beam-mode row: "Pulse: release when the cell is marked". `chordrun` bot releases on the mark: Pulse 42 / 46
  and 36 / 41 resolved (was 17 / 47, 9 / 42); band 0.963 PASS; chord share 9.9 % (near its 10 % report line).
- Observed (screenshot 390×844, Beam 2 at 0.83 charge): 3 outlines, the first bright, readable on Hearth rock. No bugs.

## Session 244 — Audit: chord share vs supply, B-139 raycast skip at the origin, 09 / 05 archive (v1.18.185, D-295)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `beam.js` S-90 (`pulseWalk` dry / live,
  `dryHit`, `pulseMarks`, the draw hook), `world.raycast` `skip`, `chordrun.mjs` (bot release, share metric).
- B-139: a dry walk from inside rock read marks 0,0,0 while the burst broke 0,1,2: the origin cell ignored `skip`.
  Fixed in `world.js`; new `pulse.cjs` row (fails on v1.18.184). Unreachable in play.
- Chord share (orchestrator's ask): 9.9 / 8.0 % Drift / Surge, per run 4.7–21 %; Pulse 10.3 % ≈ Focus 11.2 %. A world's
  chords hold 307 worth mean, 345 max: a find, bounded by supply. New `chord.cjs` row ≤ 360 (D-295).
- B-137 closed (carried twice, quiet since 235). Archived 09 sessions 234–238 and 05 v1.16.171–v1.17.180 word for word.
- Workflow review: too little: a report-only gate line with no stated ceiling. Too much: none. Rule in D-295.

## Session 245 — Build: S-91a Seep springs, flood, steeped ore, save (v1.18.186, D-296)
- New `seep.js` (`seepSites`, `makeSeeps`, `updateSeeps`, `nextSeepCell`, `seepBonus`, `loadSeeps`, `clearSeeps`);
  `game.js` picks sites before the gel carve, stamps after the chords, updates after them, +1 in `onCellBroken`.
  `SAVE_FORMAT` 35 (`seeps`, `seepSkip`); `runBot` `seep: 'off'`.
- Measured: `SEEP_TRIES` 40 left 1–2 Veil springs on some seeds; 200 fits 6 on 512 worlds (D-296).
- Checks (`seep.cjs`, in smoke): placement 64 seeds × both sizes, stamp, sleep / wake, rate 4,7,10,13 at 1–4 s, reach
  40, BFS order, Drift = Surge, woven cell frees volume, steeped +1 / off-flood 0, save, old save skip. No bugs.
- World-diff checks (`spire`, `worldsize` pin, `boss` lair + clearBosses) read a spring's 3×3 as generated (`seepStamped`).
- Not drawn yet (S-91b): a flood is only visible as open floor; no screenshot (no visual change this PR).

## Session 246 — Build: S-91b Seeps read (v1.18.187, D-297)
- New `seepview.js` (`drawSeeps`, `drawSeepMarks`, `steepedCells`, `seepDot`); one call each in `render.js` / `hud.js`;
  legend row "Seep", Guide `.g-seep` after Chord, `audio.seepDrip` / `seepFull` called from `updateSeeps`.
- Measured: aqua-white #bff6ff is 24 vs the Veil edge and 7 vs Shard (all visions); #c8f8c0 ≥ 28 vs every ring edge.
  Legend at 320: 5 lines with 18 kinds; 5 / 3 px gaps → 4 lines normal, Large still 5 (width-bound, D-297).
- Checks: new `seepmap.cjs` (node: drip count 39 + 1 settle near, 0 far; inner line = seepBonus ore; map dot + pale
  cells only once seen; browser: dormant dot, every flooded cell filled + 1 front, legend Seep once seen), `colours`
  (17 seep pairs), `guide` (Seep row), `audio` (drip / settle levels), `mapview` (Large ≤ 5 lines).
- Screenshot 390×844 viewed: the cross tunnel fills pale green, front brighter, 3 steeped ores outlined. No bugs.
