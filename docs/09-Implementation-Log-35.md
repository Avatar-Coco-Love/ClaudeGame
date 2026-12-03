# 09 — Implementation Log, part 35

Continues `09-Implementation-Log-34.md` (part 34 neared the 8 KB cap at session 256); sessions 257–258 archived in audit 264 (`archive/2026-12-03-09-sessions-254-258.md`), 259–263 in audit 269 (`archive/2026-12-03-09-sessions-259-263.md`). Newest last.

## Session 264 — Audit: B-143 the build budget under gate load, 09 archive (v1.20.205, D-320)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `temper.js` (sites in game = seed-only
  draw on 40 seeds; the Burrower can't dig it, a Rift never retypes it, weave / destroy keep the pay once),
  `temperview.js`, S-95 `pickPlace` / `otherCarried` / Guide cards, the HUD key (`craft.last` in it). No bug found.
- B-143 (fixed): the 256 new-Game budget timed while the bot gates ran on the 4 cores; it now awaits `gates.idle()`
  (D-320); this smoke waited 0 s (gates already done, 84 / 90 / 116 ms), so B-143's load may not be the gates. Profile (node): 20 ms a game, `generate` ~70 %, site draws ~25 % (`gelSites` ×4, `ventSites` ×2).
- D-315…D-319 match the code. Debt carried twice: none. 09 sessions 254–258 archived.
- Workflow review (D-138): the same timing flake came back 130 sessions after B-096 because its fix (more seeds) treated
  the symptom; a load-sensitive check now names its load and removes it. Too little: a perf trend line (watch added).

## Session 265 — Build: S-94b2 Temper map / legend / Guide / sound / hint (v1.20.206, D-321)
- `temperview.js`: `temperCold` (beam.js, a cold hit), `temperCues` (heat.js: the cold window, the ring once a crossing
  near a seen vein), `temperHint`, `drawTemperMarks` / `temperMark` (hud.js); Guide row; `audio.js` 2 tones.
- Observed: the spec's hint line was cut off at 390 px (screenshot), shortened (D-321). Node probe: from cold the ring
  lands at heat 0.50, the hint holds 234 frames cold, none hot. Map screenshot: ⊠ marks read apart from vents.
- B-144 (caught before merge): the legend row made 21 kinds, 5 lines at 320 px (`mapview.cjs`); row dropped, Q-066.
- New `tempermap.cjs` (3 node + 1 browser), `guide.cjs` + 1, `audio.cjs` + 1. Fails on v1.20.205 (no exports).
