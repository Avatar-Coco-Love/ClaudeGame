# 09 — Implementation Log, part 42

Continues `09-Implementation-Log-41.md` (part 41 at 7.8 KB after session 326); sessions 327–329 archived in audit 334 (`archive/2026-12-10-09-sessions-324-329.md`). Newest last.

## Session 330 — Audit (deferred from 329, D-402): Triad sweep, B-159 / B-160, tests run alone (v1.24.271, D-403/404)
- No subagent tool: sweep in-session, newest code first (D-232): `triad.js`, `triadview.js`, `bossbar.js`, music
  layers, `beamFoes` users (arc, Pulse, Echo, Ward, Weave): shielded hp restored each frame, no stray kills.
- **B-159** (fixed): after a reset, a cell turning solid on the walk home (woven / re-formed) left the Triad homing
  forever, `live` with `bossAwake` on (no weather / rifts world-wide): 3 / 3 seeds stuck on the old code. Now a
  blocked step rebuilds the field (or rests). New `triad.cjs` reset check (the reset had none) fails on the old code.
- **B-160** (fixed): the Heart-bare tone played at the Nexus after a death / flight (≤ 7 s); now within
  TRIAD_ENGAGE_R only. `triadview.cjs` check fails on the old code.
- Edge cases: mode switch, page hidden, reload (whole at rest), old saves (43 upgrade), New Cycle (`triadDown` false):
  clean. Death mid-fight: the 20 s reset heals it (spec). Banner at 320 × 568 with all actions: low left (8, 391),
  clear of ⊕ Matrix and the hint; `pointer-events: none`, so the move stick under it still works. Shot viewed.
- Debt carried twice (D-144): 26 test files → `runStandalone`, each run alone: all pass; `docs.cjs` gate (D-403).
- D-395…402 checked against the code (TRIAD_* numbers, engaged reach 20, bar 168 / 126, banner places): match.
- Archive: sessions 319–323 → `archive/2026-12-10-09-sessions-319-323.md`; changelog v1.23.252–v1.24.259 →
  `archive/changelog-v1.23.252-v1.24.259.md` (`HISTORY_PARTS`). Debt: `04-Roadmap-9.md` (bar re-measure, no cull).
- Workflow review: 5 owner-directed boss PRs became 8 (c split mid-run, the Audit slipped): split at Design, state
  the run's total with its due sessions (D-404). Next: Build 331 S-103d, then S-102d.


## Session 331 — Build: S-103d the Triad gate + tuning, M32 ✅ (v1.25.272, D-405)
- Built: `tools/triadbot.mjs` (surgebot route `triad`; `tick` / `drive` take an aim; a linked Node is no foe), `bossrun
  --boss=triad` (both bosses down, the Crucible's start / Sink / Wards; reports linked share, Heart steps, tether hits),
  gate in `triad.cjs` (prestarted in `gates.cjs`; × Crucible from the plain bossrun of the same run).
- Measured (8 seeds, top): 90 / 0.35: 0.60 / 0.53 min. Tuned 210 / 0.25: Drift 1.17, Surge 1.07 (1.75 / 1.55× the
  Crucible's 0.67 / 0.69), ratio 0.841, 0 deaths, Nodes linked 6 % / 9 %, 26 / 28 Heart steps, 5 tether hits, 2 Node
  embers (Surge stays in its lane). The × Crucible check fails on 90 / 0.35 (0.90 / 0.77×).
- Seen: in Drift the fleeing Heart parks Nodes in rock and the beam must dig to them (slower than Surge); in open
  caves Surge must cut its own lane. Mid build (advice, Q-034): Drift 7 / 8 down med 3.99, Surge 2 / 8 (deaths med
  6.5, Glitches + Burrowers): the Triad is a top-build fight; next Design to judge. Probe pitfall: a goal with no path
  searched the whole map each frame (a 10 min run); goals now cool 1 s. No game bugs. Next: S-102d.

## Session 332 — Design (owner-directed): the tutorial is M33; specs S-104a…d (v1.25.273, D-406…408)
- Owner: "the tutorial should be the next milestone" → Q-076 resolved (D-406): M33 before S-102d (M33 = v1.26,
  M31 = v1.27); run a → Audit 334 → b → c → Design 337 → d (6 sessions, D-404). Shape (D-407), specs `07-…-49`, Q-077.
- Play-test (390 × 844 touch, fresh profile): title = New World / Settings / Guide + a controls line; the first hint
  goes at the first mined cell, and 6 plain cells in the next line was the Anomaly's, not the shards' (an anomaly near
  the Nexus): the first minute teaches by seed luck. Title at 320 × 568 with a save: 557 / 568 px (no room for a row:
  the Tutorial button joins Settings / Guide). No page errors, no bugs.
- Triad (brief, D-408): `bossrun --boss=triad --build=mid --seeds=4`: Drift 4 / 4 (3.75 min), Surge 1 / 4 (deaths med
  8.5, mostly Glitches / Burrowers; the bot never retreats). Kept: a top-build capstone, mid build is advice.
