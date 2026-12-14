# 09 — Implementation Log, part 44

Continues `09-Implementation-Log-43.md` (part 43 at 7.6 KB after session 341). Newest last. Sessions 342–343 archived in audit 349 (`archive/2026-12-13-09-sessions-339-343.md`); 344–348 in audit 354 (`archive/2026-12-14-09-sessions-344-348.md`).

## Session 349 — Audit: Hallmark map / Ledger / tour sweep clean, 09 + changelog archives (v1.27.290)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-105b `hallDim` (knot / chord / seep /
  seam / bolide marks: dim only in the family's leaning, alpha reset after each mark, noted for the legend like a seen
  one), S-105c (`hallMade` at the Ending, `cleanCycles` keeps `hall` only when `true`, `leanHalled` Plain never, save
  44 an identity step), S-105d1 (`hallTour`, `tour` in knot / chord / seep / bolide / seamrun: every no-tour branch
  as before). No bug found.
- D-421…425 checked against the code (seep wake on load, `HALL_DIM` on map and minimap, `hall: true`, tour option):
  match. No debt carried twice. `09` sessions 339–343 → `archive/2026-12-13-09-sessions-339-343.md`; `05` v1.24.264–
  v1.24.271 → `archive/changelog-v1.24.264-v1.24.271.md` (05 was 7.99 KB of 8; HISTORY_PARTS updated).
- Workflow review (D-138): too much: none seen. Too little: Design 347 guessed ~40 min a tour, measured 2–10 (build
  348): a tour bot was cheap and would have priced the gate before the spec. Already the rule ("measure before
  deciding", CLAUDE.md); no change (no D-xxx). Smoke 1182 / 1182 (1941 s); a first run lost its Chromium mid-way
  ("Target closed", 15 browser groups unrun, a tool time limit at 1800 s), rerun clean: environment, not code.

## Session 350 — Build: S-105d2 the `hallrun` gate, M34 ✅ v1.28; owner's brief → launch-first plan (v1.28.291)
- `hallVerdict` + `ratioInterval` in `hallrun.mjs` (16 seeds default), chords toured with Focus, `HALL_GATE_MIN` 40
  (config-2), prestarted in `gates.cjs`; `hallmark.cjs` checks the verdict (fails on d1: no `hallVerdict`) and the gate.
- Observed (16 × 2, 60 min cap, ~35 s): all five PASS, every world spent; last spend medians knots 4.2 / 4.5, chords
  7.2 / 7.9, seeps 2.0 / 2.0, bolides 3.3 / 3.3, seams 4.9 / 5.5 min (Drift / Surge). With the old beam rule (Wide /
  Pulse / Arc) chords were 181 bad of 766 (24 %): Focus 22 / 768. Grained: Surge slower on all 16 seeds, interval
  1.098–1.18 (watch, D-426). No bugs.
- Owner asked for a view on an outside expansion brief, then to fold it into the docs: `04-Roadmap-10.md`, Q-067 note,
  D-427; S-106a specced (`07-…-51`) so Build 351 has a slice.
