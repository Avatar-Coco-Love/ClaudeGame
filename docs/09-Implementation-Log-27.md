# 09 — Implementation Log, part 27

Continues part 26 (`09-Implementation-Log-26.md`); sessions 196–199 archived in audit 204 (`archive/2026-11-29-09-sessions-194-199.md`). Newest at the bottom; read the tail only.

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
