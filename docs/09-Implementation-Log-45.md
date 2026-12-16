# 09 — Implementation Log, part 45

Continues `09-Implementation-Log-44.md` (part 44 at 7.5 KB after session 350). Newest last. Sessions 351–353 archived in audit 359 (`archive/2026-12-16-09-sessions-349-353.md`).

## Session 354 — Audit: dense ticks / Large-text sweep / hallrun gate sweep, B-168 gel rim caps, 09 archive (v1.28.295, D-431)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-106b1 `paintDenseMarks` + `densemark.cjs`,
  S-106a `textsweep.cjs` + the coarse CSS rows, S-105d2 `hallVerdict` / `HALL_GATE_MIN` / Focus chords in `hallrun.mjs`.
- **B-168** (fixed): the dense ticks leave `lineCap` 'square' on the chunk canvas, so every gel rim painted after them in a
  chunk with dense cells overshot 0.75 px at both ends (all 8 such chunks, seed 4242 / 256, node probe); on graphics Low a
  reused canvas gave the rims pass 3's round caps. `paintChunk` now resets cap / join / alpha / blur at its start and
  `paintGel` sets its own cap (D-431). New `densemark.cjs` check fails on v1.28.294 (caps square), passes now.
- D-426…430 checked against the code (gate in `gates.cjs` SMOKE, Focus tour, `textsweep` / `densemark` in smoke,
  `DENSE_MARK`): match. No debt carried twice. `09` sessions 344–348 → `archive/2026-12-14-09-sessions-344-348.md`.
- Workflow review (D-138): too much: none seen. Too little: B-168 is the second canvas-state leak across chunk paints
  (B-127 was the first): a rule broken twice gets a check, so the reset sits at the top of `paintChunk` and the check
  starts from a context left at 'round' (D-431).

## Session 355 — Build: S-106b2 ore pings by shape (v1.28.296, D-432)
- New `src/oreping.js`: the pickup paths at 0.45 scale; `hud.js` draws it for ore marks (cache / Anomaly squares kept),
  `maplegend.js` Ping row maps colour → ore and draws the same. Node test `tests/oreping.cjs` (in smoke): 5 distinct
  signatures 2.7–4.5 px, one draw per mark over 40 marks, legend shapes; fails on v1.28.295 (stash proved). `colours.cjs`
  +10 ping pairs (shapes ping-*), 210 pairs pass under all four visions.
- Looked: big map at 390 × 844 ×4 with 30 pings: ▲ ● ≈ ⬟ read at a glance, ◆ reads as a narrow tick at 2.7 px wide (fine
  beside the others). The legend's Ping row shows 4 shapes at most (MAX_DOTS), so in a world with all five ores the fifth
  hides there; left as is (the map itself shows all). No bugs.

## Session 356 — Build: S-106c the old-phone budget, M35 ✅ (v1.29.297, D-433)
- `tools/perf.cjs` gains `AUTO=1`: Graphics left on Auto from L0 when the throttle starts, every step logged with its time,
  mean / median frame per level. Phone 390 × 844 DSF 3, 6× CPU: loot L1 3.0 s, L2 6.0 s (L0 med 100, L2 med 33 ms);
  surge L1 2.9 s, L2 5.8 s (L0 med 83, L2 med 17). Fixed L0 vs L2 (20 s each): loot 127.1 → 38.3, surge 85.5 → 20.5.
- Bar met (≤ 10 s, ≤ 0.6×): no draw change; M35 ✅. The two probes ran side by side, so ms are high; ratios hold.
- B-169: the first smoke failed `history.cjs` (1.29 had no milestone name, no `## M35 ✅` heading); both added.
- Observed: Auto never bounced back up under 6× (p90 stays above the fast bar at L2 in loot); fine, L2 is the floor. No bugs.

## Session 357 — Design: the fourth boss specced, M36 the Antipode (v1.29.298, D-434 / D-435)
- Play-test, `bossrun.mjs` 8 seeds top build: Crucible Drift 0.67 / Surge 0.69 min (1.055), Gyre 0.69 / 0.66 (0.954),
  Triad 1.17 / 1.07 (0.841): all PASS. Surge deaths 0 in all 24 runs; Triad Node linked share med 0.06 (its shield
  rarely holds against the bot); one Triad Surge run stuck + skipped (gate still passes, watch it in S-107d).
- Looked: `TRIADVIEW_SHOT` at 390 × 844, severed tunnel state: stubs, open Nodes, banner clear of ♪ ≡ and the map. No bugs.
- Q-067 still blocks the Play steps, so the wait is filled with the fourth boss (D-435): the Antipode (D-434), specs
  S-107a…d in `07-Build-Specs-52.md`; roadmap M36 in `04-Roadmap-10.md`, the pillar line in `01`. Next: Build 358 S-107a.

## Session 358 — Build: S-107a the Antipode, Drift form end to end (v1.29.299, D-436)
- `src/anti.js` (rise after the Gyre, mirror intent, move, pin, bore, touch, leash / reset, loot once, basic draw),
  hooks one line each in game / render / spitter / main; save 45 `anti`; `tests/anti.cjs` (9 node + 1 browser checks).
- Looked: `ANTI_SHOT` 1280 × 800, pinned east against bedrock: open hollow rhombus in its ring, dashed ghost at I. OK.
- **Probe** (scratch bot, Drift, top build, 8 seeds, stand 3.3–3.5 cells out, beam while open, 60° round on unpin):
  downed 2 / 8 (26 s, 31 s; 17 s of beam each), the other 6 never pinned. Measured: rays from C on 36 bearings find rock
  within 4.6 cells on 12 / 36 for one seed but 0–3 / 36 on six; 18–32 / 36 find none within 7. The spec's "fresh 9 × 9
  room" is open cave on most seeds, and pinned at a wall 4.1 cells out it is ≥ 7.4 cells from a core that can pin it,
  near the top build's 7.9-cell reach (mid build 5.6). → Q-079, before S-107b.
- Found + fixed in the slice: a reset that only healed left it live, so `bossAwake` (weather / rifts) stuck on: it rests.

## Session 359 — Audit: Q-079 the Antipode's reach → a re-formed rim (v1.29.300, D-437)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-107a `anti.js` / `anti.cjs`, S-106b2
  `oreping.js`. No bug. Top issue Q-079 settled (D-437): `reform` at each rise lays rock past ANTI_ROOM 3.5 within ANTI_R,
  doorway toward the core; ANTI_K 2. Measured: rim 86–155 cells on 8 seeds; a core 2 cells out pins it 4.96–5.12 cells
  away on every non-door bearing, 8 / 8 seeds (old: 6 / 8 never pinned). Nearest vault / Spire to the Gyre lair over
  40 seeds: 14 cells Chebyshev (the floor guard never bites today). New check fails on the old code (stash-proved).
- Looked: `ANTI_SHOT` 1280 × 800: a round room of ring-coloured rock, doorway west, pinned east, ghost in the bedrock. OK.
- Seen: at 2 cells out, I is one cell into the rim, so one bore frees it (1.2 s pins): S-107d tunes ANTI_BORE_S / HP.
- `anti.cjs` geometry moved to the new room (core 3 cells out, bedrock 4…7). D-431…436 checked against the code: match.
- Archives: `09` sessions 349–353 → `archive/2026-12-16-09-sessions-349-353.md`; 05 v1.25.272–275 →
  `archive/changelog-v1.25.272-v1.25.275.md` (HISTORY_PARTS updated).
- Workflow (D-138): too little: Design 357 specced a pin band ("the fresh 9 × 9 room") without measuring the lair's
  surroundings on seeds; CLAUDE.md's "measure before deciding" covers it, so no new rule. Too much: nothing new.

## Build 360 — S-107b the Antipode's Surge form, the mirrored beam (v1.29.301, D-438)
- `anti.js` `mirror`: held beam (not Weave) cast back from I, opposite direction, your reach, stopped by rock (pinned:
  buried, length 0); tell line from frame 1, live after ANTI_LAG 0.3 s; Surge hurt 4 hp per hurt grace (8 / s); Pulse:
  line while charging, one shot of 4 per burst. `bossrun` `cause()` counts `anti.js` as boss. New `anti.cjs` checks
  (node + browser) fail on the old code (stash-proved). Measured: 24 hp in 3 s held, first hurt 0.317 s.
- Looked: 1280 × 800, core 1 cell west of C, beam held east: the gold return line runs from the free rhombus back onto
  the core, over the core's own beam. Readable; S-107c's look can part the two colours. No bug.
