# 09 — Implementation Log, part 27

Continues part 26 (`09-Implementation-Log-26.md`). Newest at the bottom; read the tail only.

## Session 196 — Build: S-79a, the Weave beam mode (v1.14.137, D-240)
- New `weave.js`: `castWeave` (intent cell = open cell before the ray's hit or its end; a lay per 0.25 s), `weaveRefusal`,
  `layWoven` (1 ◆ from cargo, a 25th retires the oldest), `updateWeave` (45 s), `drawWoven` (lattice, blink), `wovenBroken`.
  `T.WOVEN` 16, Research `weave` ● 45, mode `weave` (⊠) last in the cycle. `destroy` keeps a woven cell's `broken` bit.
- `weave.cjs` (8 node checks + 1 browser) in smoke; every check needs `weave.js`, so all fail on v1.14.136. `colours.cjs`:
  the woven lattice vs the 10 ring edges (cyan tints all failed Veil's edge, ΔE 18–24; 235,255,255 clears 25).
- Seen in the screenshot (1280 × 800): a hold east lays 3 cells toward the core, then "Something is in the way" (the
  core's own cell); the lattice reads as rock-like, apart from Shard ore. Range ≈ 3 cells, so most lays are at full range.
- First test draft put the wall 5 cells out, past the ray's reach, so lays landed at full range; wall moved to 3 cells.
  A cell 6 cells from the Nexus centre sits on the ring + 1 line (6.5 cells): the check uses 5.
- No save change: woven cells are not in the save (they load as open; checked).

## Session 197 — Design: play-test the Weave, S-79b revised (v1.14.138, D-241)
- Node play-test (scratch script, not shipped): 10 seeds × Veil / Deep × both modes, a Tracer toward a core at the end
  of a dug tunnel, with and without a Weave hold when it is ≤ 8 cells. Drift and Surge gave identical rows. Arrival
  unchanged in most trials; in the rest the hunter vanished within 0.6 s of the lay. Browser (1280 × 800, Surge): one
  woven cell 3 cells back in a dug tunnel; the Tracer was gone before the first poll at 0.5 s. Screenshot viewed: the
  lattice reads as a closed door in the tunnel, the hold kept 9 ◆.
- **B-120** (open, S-79b): a woven seal drops the hunter off its field (−1) and it fades at once: 1 ◆ deletes a hunter.
- **B-121** (open, S-79b): the first lay of a hold uses the core's old facing (it turns at 18 / s): seen at (172,125)
  while aiming west from (174,128).
- Dug radial tunnels often break into another cave, so "weave the cell behind you" rarely seals; S-79c's bot now
  weaves on the line of sight. Checked, no change needed: Feint read, Decoy sight, Echo (mines ore only), light and
  collision all treat woven as solid (`w.solid`). The Burrower's dig set skips woven cells (it stops at them).
- Q-050 resolved by D-241 (waiting is the delay; nothing breaks a woven cell but the beam).

## Session 198 — Build: S-79b, hunters meet the Weave (v1.14.139, D-242)
- `flow.js`: `bfs()` split out; `f.w` = the same box with `T.WOVEN` open, built only while `game.weave.live` has cells.
  `hunter.js`: off `f` but on `f.w` = sealed (`e.sealed`): presses down `f.w`, no stall, no fade. `weave.js`: the lay
  clock holds while the facing is > `WEAVE_AIM_DEG` 15° off `p.aimTo` (set in `game.js` from the aim intent).
- New `weaveseal.cjs` (4 node checks) in smoke. On v1.14.138 the seal check fails (gave up, faded) and the aim check
  fails (laid on the first frame, 105° off); the detour and Feint checks pass there too (checks, no change, per spec).
- B-120, B-121 fixed. First draft put the seal 7 cells from the core: arrival took 2.2 s at Tracer speed; moved to 4.
  First Feint hall was 3-wide at the core's cell: it dashed there; the hall now narrows to 1 at the core.

## Session 199 — Owner ideas: faceted rock and the Gel (v1.14.140, D-243)
- Owner feedback in chat took this slot; the due Audit moves to session 200.
- Prototyped facets in `paintChunk` (not merged): screenshot by the Nexus viewed, before and after; facets read as cut
  crystal, gems and neon edges stay on top. Chunk paint 1.2 → 2.7 ms (60 chunks, best of 3). No B-xxx.
- Logged S-80 and the Gel (Q-051) in `04-Roadmap-6.md`. `05` oldest two entries archived word for word (8 KB cap).

## Session 200 — Audit: B-122 the Weave buried placed items, 09 + 05 archive (v1.14.141, D-244)
- No subagent tool: sweep in-session, newest code first (D-232): `weave.js`, `flow.js` `f.w`, the sealed branch in
  `hunter.js`, `weaveseal.cjs`. No open debt carried twice (D-144).
- **B-122** (fixed): `weaveRefusal` checked the core, foes, pickups and the Echo, but not placed items, so a hold laid
  `T.WOVEN` on a Beacon / Relay / Heat Sink / Ward / Decoy cell (Crafting's rule: items sit on open floor). Now
  'body'. New `weave.cjs` check fails on v1.14.140 (all 5 kinds woven), passes after.
- Checked, no bug: a new world / cycle builds a new Game (fresh `weave`); a woven cell opened by a beam leaves `f.w`
  built until the next field rebuild (it equals `f` then: harmless); `f.w` BFS ≈ 0.01 ms per build in node (81 × 81
  open box), so no perf watch. Saves: woven cells keep the floor's `broken` bit, so a load reads them open.
- D-238…D-243 match the code (D-243 is a roadmap note, not built). Archived 09 sessions 189–193 and 05
  v1.12.118–120 word for word (`archive/`).
- Workflow review: the bug was a refusal list that copied part of an older rule (Crafting's) instead of calling it.
  Too little: reuse of the one "what occupies a cell" rule; noted, not a rule yet (first case). Too much: none seen.

## Session 201 — Build: S-79c `huntrun --weave` report (v1.14.142, D-245)
- `tools/huntrun.mjs --weave`: a run per seed where the bot weaves ≤ 2 cells on the line to each hunter at first sight
  (≤ 8 cells); rows per ring and mode (laid, ◆ spent, cost with / without, sealed, sealed then reached) and a bounds line.
  `weave.cjs`: a 1-seed, 2-minute report check (fails on v1.14.141: no rows); prestarted in `gates.cjs`.
- Observed (16 seeds, 10 min, `--no-echo`, ~2 min wall): ~26 cells / run; cost with / without the Weave: Deep Drift
  5.4 / 6.7 %, Surge −0.3 / 0.4 %; Shoal 8.1 / 11.5, 14.0 / 19.1; Kiln 13.4 / 15.4, **27.5 / 17.2**. Saving Drift 20.2 %,
  Surge −2.0 %: out of band. Floor ok (9.2 / 12.9 %); 316 sealed, 109 later reached the core (a delay, not a delete).
- Life 30 s: Drift 23.5 / Surge −5.6 %; 60 s: 8.0 / −18.8 %. Not the life; kept 45 (Q-052, Design 202).

## Session 202 — Design: Q-052 narrowed to Kiln Surge, S-79d split, S-80 specced (v1.14.143, D-246 / D-247)
- Ran `huntrun --weave --no-echo --seeds=16` and 9 variants (tool edits not kept): life 10 / 20 s, Kiln heat off, Feint
  slot off, cells beside the line / nearest the hunter, hold fire through a woven cell, a far-lay control, no Pincers,
  32 Kiln seeds. Every near-the-fight rule loses in Kiln Surge (+6…+14 points); Shoal Surge saves; Deep has nothing to
  save. Pincers carry half. Per seed Kiln Surge swings ±40 %, so read pooled. Numbers in D-246.
- Suspect for S-79d1: the sealed branch sets `e.best = Infinity`, `e.stall = 0` every frame, so a released hunter starts
  a fresh give-up clock; Kiln gave up 101 vs 88 but kills fell 242 → 224 and heal trips rose. Not yet a B-xxx.
- Screenshot (`weave.cjs` WEAVE_SHOT) viewed: woven lattice reads apart from rock; rock is flat squares, as S-80 expects.
- Specced S-80 (`07-Build-Specs-25.md`); S-79d → d1 (probe) + d2 (gate). Workflow: none changed.
