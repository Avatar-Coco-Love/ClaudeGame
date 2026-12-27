# 09 — Implementation Log, part 53

Continues `09-Implementation-Log-52.md` (part 52 at 7.9 KB after audit 414). Newest at the end. Sessions 414–418: `archive/2026-12-27-09-sessions-414-418.md`.

## Audit 419 — asks, Wanderer, prices sweep; the smoke in two lanes; B-190 (v1.38.360, D-508)
- No subagent tool: sweep in-session (D-232): `ask`, `askui`, `wander`, `wanderview`, the bite, their wiring in `game` / `main` / `hud` / `music` / `log`, `workrun`, `wanderrun`, `pacerun`.
  No bug in play. Tried on paper: an ask across Grow, a reload mid-visit, a Bolide moved since, a Rift, Wake or death mid-visit, sheets and pauses. D-499…D-507 match the code.
- **Browser files in two lanes** (debt of six audits): the whole smoke, gates cached, 1,091 → 703 s here; the browser files 870 → 522 s. The same 1,445 check names, serial and in lanes,
  plus 3 new ones. One check broke in the first try: `ending.cjs` slept 3 s and missed the 5 s sequence; it now reads it by the sequence's own clock.
- `workrun` empties its hold on every trip: mined before 56.1 → 58.9 worth a minute, pay ÷ cost Veil 1.25 → 1.21, Deep 1.28 → 1.21, Surge ÷ Drift 0.97 → 0.94: PASS.
- **B-190** (open, Design 422): the same slip sits in the other site gates. With the trip held in `surgebot`'s hook (tried, not kept), new against old, "mined a minute" and verdict:
  - `bolidrun` 37 → 58 Drift, 42 → 68 Surge: a Bolide pays 0.76 / 0.65 of mining, not 1.27 / 1.08. FAIL (≥ 0.8): the largest miss, its pay is too small.
  - `seamrun` 57 → 71, 62 → 84: a Seam 0.98 / 0.78. FAIL by a hair in Surge. `temperrun` Surge ÷ Drift 0.91 → 0.83, FAIL (few veins: 17 / 15).
  - `geoderun --powered` Drift ÷ Surge 1.17 → 1.25, FAIL at the bound; shares fall to 20 % / 14 %. Chord, Gel, Seep, Knot (both plans), Works still PASS.
- Workflow review (D-138): every gate compares a site to "mining", and nobody had checked that the bot mines well; a yardstick needs its own check. Too much: nothing new.

## Session 420 — Build: S-117c set rock, B-187; M44 done (v1.39.361, D-509)
- `T.SET` beside `T.WOVEN` in every place the spec listed; that list was whole. `weaveRefusal` split: `groundRefusal` (what never holds laid rock) also cleans a save's `set`.
- **B-187 fixed:** `weaveRefusal` asks `workCell`. New check fails on v1.38.360.
- **Found by the browser check, not the spec:** a ring round a Beacon crosses its own road; the gate there darkened it and every cell after it was woven (9 of 20 set). Now 19 of 20.
- **B-191 found and fixed:** a core pressed against a wall on its right or below was saved half a pixel inside it (`Math.round`), and a load then put it back at the Nexus. Measured in the Nexus's
  own room: thrown 184 and 143 px. Out in the Deep it was the whole way home. Old as saving itself; every auto-save while hugging a wall had it.
- Den checks, Surge, 90 s: closed, 0 hunters spawned; one cell open, they come and reach the core. One already out when the last cell shuts gives up after its 6 s; behind a woven wall it waits.
- Screenshots viewed at 1280 × 800 and 390 × 844: set and woven told apart at once, side by side.
