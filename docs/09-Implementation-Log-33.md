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
