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

