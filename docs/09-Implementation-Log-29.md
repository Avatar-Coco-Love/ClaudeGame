# 09 — Implementation Log, part 29

Continues part 28 (`09-Implementation-Log-28.md`); sessions 209–213 archived in audit 219 (`archive/2026-11-30-09-sessions-204-213.md`). Newest last.

## Session 214 — Audit: B-129 HUD "+n" vs a spend, reach gate at 32 seeds, 09 + 05 archive (v1.14.155, D-261)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `hudcard.js`, the S-84 facets switch
  (`facetsOn`, `setFacets`, quality changes), `huntstat.mjs` `floorCheck` / `powerCheck` and huntrun's pooled line, `rayT`.
  No open debt carried twice (D-144).
- **B-129** (fixed): the "+n" base was the bank before the run's first change, so a spend inside the run (craft, Lens,
  a buy while a deposit streams or a Relay banks) cut or hid the gain. A drop now lowers the base by the drop. New
  `hudcard.cjs` step (+6, −50, +4 → "+10") reads "" on v1.14.154, passes after.
- Q-055 read: main Deep 32 seeds, reach 82 % of 110 (ok), all Tracers 80 % of 178, ghost 38 %; Deep Surge −0.4 %
  (−2 SE −2.8 %, floor ok). Closed (D-261): smoke's reach run is the 32-seed one (+40 s on the gate side).
- Checked, no bug: facets on / off repaints once (Low never facets); the floor / power helpers match D-258 / D-259.
  D-250…D-260 match the code. Archived 09 sessions 200–203 and 05 v1.13.131–v1.14.140 word for word (`archive/`).
- Workflow review: Q-055 waited 3 sessions for a 53 s run. Too little: running the cheap read when a question names
  one; too much: none seen. Noted, no rule yet (first case).

Continued in `09-Implementation-Log-30.md`.
