# 09 — Implementation Log, part 42

Continues `09-Implementation-Log-41.md` (part 41 at 7.8 KB after session 326). Newest last.

## Session 327 — Build (owner-directed, D-399): S-103b the Triad's Surge form (v1.24.268, D-398)
- Play-test first (Design 327's, done here): Drift form at 390 × 844 in a 1-cell tunnel, one shot viewed. The Heart
  fled east to the screen's edge within 9 s (7 steps), three dashed tethers and hollow Nodes over the rock: the fight
  leaves a portrait view fast, so the boss banner (S-103c1) matters most on phones. Pieces read over the dark. No bugs.
- Built: `triad.js` Surge form (chase one cell short, tether hurt + re-arm flash, Node embers), TRIAD_SURGE_STEP /
  TETHER_DMG / TETHER_TELL_S / EMBER_S / EMBER_STAGGER in `config-2.js`, `bossrun` cause. `triad.cjs` + 3 checks
  (11), each failing on the old code. Surge shot viewed: the Heart stops beside the core, open Nodes hollow over rock.
- Probe (scratch bot, Surge, 8 seeds, Glitches / Hunters off, 16-cell lane): top build 5 / 8 down, median 101 s,
  0 deaths with a tether dodge (a still bot took 16–23 tether hits and died once on 2 seeds); mid 4 / 8, 0 deaths.
  Misses are the bot (no herding out of a side cave). Seen: in a 1-cell lane no Node ever fires (they sit in rock);
  embers come in rooms where a pillar cuts a tether. For S-103d's `triad` route. Next: Build 328 S-103c1.

## Session 328 — Build (owner-directed, D-399): S-103c1 every boss reads as one (v1.24.269, D-400)
- Built: `bossbar.js` (`bossRead` engaged rule + one health bar; `place` finds the banner's band), `#boss-bar` in the HUD,
  `music.js` boss layer (MUSIC_BOSS), `boss.js` `drawBossOutlines` over the darkness, BOSS_OUTLINE in `config-2.js`.
- Checks (each fails on the old code): `bossbar.cjs` (read per boss × mode, bar falls, gone once down; place; 390 × 844
  browser: shown in Drift / Surge, hidden under the map / far / down, outline drawn), `hudzone.cjs` + the banner in 15
  viewports, `audio.cjs` boss layer, `colours.cjs` outlines vs their ring (8 pairs).
- Measured: boss layer held -46.2 dBFS per 50 ms (trough -56.8, a beat), peak -41.4 vs the sting's -31.4, 0 % > 2 kHz,
  silent 2 s after, Drift = Surge. Shots viewed (390 × 844 Crucible / Gyre / Triad, 1280 × 800 Crucible): banner beside
  the map at 390 (152–171 px wide), top centre at desktop; outline reads as a frame, not rock.
- B-159 (fixed before merge): a drone built mid-render in an OfflineAudioContext sounded at gain 1 until its first ramp
  (setValueAtTime at a faked clock); the layer now starts at value 0. No other bugs. Next: Build 329 S-103c2.

## Session 329 — Build (owner-directed, D-399): S-103c2 the Triad's own reads (v1.24.270, D-401)
- Built: `triadview.js` (drawTriad moved from triad.js: glinting linked lines, dashed sparking stubs, shield rings,
  open Heart strokes + pulse, knit arcs; `rockAt`; map mark + `triadSeen`), snap / knit / rise / break in `audio.js`
  (`noise` shared with the crunch), MUSIC_HEART drone (`music.js` `held`, the rumble's builder), legend row, Guide
  "Bosses" row, ending "Bosses n / 3", Version history names 1.25.
- Checks (`triadview.cjs` fails on v1.24.269; guide row too): rockAt, sounds on events only, triadBare, map mark,
  ending row, 390 × 844 look per state, legend row; `audio.cjs` sounds + Heart tone; `mapview.cjs` fit with 24 kinds.
- Measured: snap peak -34.7 dBFS, knit -37.2, rise -35.3, break -32.4 (sting -31.4), all 0–0.4 % > 2 kHz; Heart tone
  held -47.9 per 50 ms (trough -56.2), peak -43.2, silent 1 s after. Shots viewed (390 × 844): linked reads as a lit
  shield; severed stubs first had length 0 (Nodes inside rock), fixed to 0.6–1.2 cells; bare Heart reads open.
- No bugs. Next: Audit 330 (deferred from 329), then S-103d at Build 331 (D-402).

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
