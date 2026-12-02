# 09 — Implementation Log, part 33

Continues `09-Implementation-Log-32.md`. Newest last.

## Session 236 — Build: S-88c the Geode gate, B-138, M22 ✅ (v1.17.177, D-285)
- New `tools/geoderun.mjs` (runBot route `hook`; `surgebot` api gains `end`, `search` honours `g.keepCells`).
  Gate PASS first full run: Drift / Surge 1.149 [1.10–1.21], share 18.9 / 15.0 %, pay back 13.9 / 13.9 min. ~77 s.
- **B-138** (fixed): the first runs grew 3.9 worth / min of 9: boxed Geodes lost 2 slots each, because a beam from the
  Geode's cell to a diagonal always hits a side cell first (corner tie steps y). `rockNbrs` now skips a diagonal unless a
  side cell beside it is open. New `geode.cjs` B-138 row and two S-88a rows (counts 4 → 2, full = 4 sides) fail on v1.16.176.
- Smoke caught it: `geodemap.cjs`'s toast row needs 5 growths from a boxed Geode (now 4); its site opens a side cell.
- Spec gap: "dead-end ROCK alcoves" barely exist (most dead ends are DENSE / ore walled), so the bot digs one; and
  nearest-first put all 3 in the Veil, so it takes 2 Veil + 1 Deep.
- Observed: Surge loses slots to fights by a Geode (81 vs 9; 18 / 96 never pay back). Gate passes; Q-059 for Design.

## Session 237 — Design: M23 the Chord picked and specced (v1.17.178, D-286 / D-287)
- Play-test (Playwright 390×844, `?dev` New World, max build): Deep in Surge, the Kiln in Drift. Rings and HUD read; no
  errors. Every cell pays the same whichever beam mode cuts it, so the four researched modes earn nothing apart.
- M23 = the Chord (D-286), specs S-89a…c in `07-Build-Specs-31.md`; Q-059 settled as a fair Surge cost (D-287); Q-060
  opened (outer-ring chords). `06-Decisions-44.md` started (part 43 near the cap).
- Spec facts checked in code: Beam Range L0 96 px (a distance-2 diagonal is 90.5 px), Burrower `DIG` and Echo `ORE_KIND`
  sets skip a new cell type by construction, `T` ends at WOVEN 16.

## Session 238 — Build: S-89a Chords (v1.17.179, D-288, save format 34)
- New `src/chord.js` (sites, shape, window, pay / silence, heal, save, `clearChords`), `T.CHORD` 17 + `MATERIAL`, hp × ring
  in `World.hpAt`, terrain three-bar glyph, minimap lime, toast; `game.js` 570 lines. Step 33 → 34 (`chordSkip`, `chords`).
- New `tests/chord.cjs` (8 node rows + 1 browser row, screenshot viewed: two lime-bar cells beside the carved centre);
  `colours.cjs` adds 15 chord pairs. All fail on v1.17.178 (no `chord.js`).
- Spec gaps: the shape needs terrain, so sites read the world (D-288); lime fails Lumen under deuteranopia by colour,
  fixed by a shape (D-288). Observed: 64 seeds × both sizes always fit 6 + 6.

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
