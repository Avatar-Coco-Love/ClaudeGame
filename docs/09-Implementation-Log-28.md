# 09 — Implementation Log, part 28

Continues `09-Implementation-Log-27.md` (near the 8 KB cap). Newest last.

## Session 203 — Build: S-79d1 `huntrun --why`; B-123 found, fix split out (v1.14.144, D-248)
- `tools/whytrace.mjs` + `huntrun --why`: per contact the kind, s since sealed, hunters touching in the 2 s before, hull,
  hp share, whether the beam was on it, bot state (surgebot's onTick now passes goal / foe / healing) and heat; rows per
  ring and mode for the plain and Weave runs, a haul row (raw, owed, per-seed ratio, 3 worst), `--seed=k` for one seed.
- Read 16 seeds, all rings: Shoal / Kiln Surge, beam off the toucher 50–54 %, ≤ 13 contacts per hunter. Seed 9 (71271)
  Kiln Surge Weave: a Tracer 1 px from the core's centre touched 8 times in 7 s, hp frozen at 0.30, beam on rock.
- **B-123** (open, S-79d1b): `castBeam` / `pulseFoe` skip a foe whose projection from the nose is < 0, so a foe on the
  core (behind the 12 px nose) cannot be hit, by the player either. Fix + `beam.cjs` check written: the check fails on
  the old code and passes with the fix. With it the gate fails (Surge 5.7 % vs Drift 10.1 %, ratio 1.78), so the fix
  waits for S-79d1b's Surge retune (spec in `07-Build-Specs-25.md`).
- Smoke (`weave.cjs`): the S-79c gate run adds `--why`; its rows are checked (fails on the old tool).
- Workflow: none changed.

## Session 204 — Audit: B-124 / B-125 in the `--why` trace, 09 + 05 archive (v1.14.145, D-249)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `whytrace.mjs`, `huntrun --why / --seed`,
  the surgebot `onTick` state, `weave.js` B-122. No open debt carried twice (D-144).
- **B-124** (fixed): `whyTrace`'s `before` counted every contact in the 2 s before, the hunter's own re-hits included
  (0.9 s apart), so one hunter pinned on the core read as "stacked"; same-frame pairs counted one way only. Now distinct
  other hunters, this frame too. Session 203's "stacked" shares were high; D-248's beam-off read is unaffected.
- **B-125** (fixed): `--seed=k` ran one seed but divided per-run means by `--seeds` (8) and printed a gate verdict
  (old: "reach FAIL" off one seed); the Echo row still ran all 8. Now one run per row, "no verdict", k outside refused.
- New `weave.cjs` checks (a fake game for the trace; `--seed=2` / `--seed=9` runs) fail on v1.14.144, pass after.
- D-244…D-248 match the code (D-246 / D-247 design only). Archived 09 sessions 194–199, 05 v1.12.121–v1.13.124.
- Workflow review: both bugs sat in a report tool whose smoke check matched the row's shape only (regex), never a
  value. Too little: value checks on measure tools (second case after B-118's kill count, D-232): D-249 makes it a rule.
  Too much: none seen.

## Session 205 — Build: S-79d1b measured, not merged (v1.14.146, D-250)
- Fix for B-123 written with a `beam.cjs` check (fails on v1.14.145, passes with it). Full smoke with it + tier cap 3 +
  Pincer 9: 793/797, FAILs Lens (S-64), Burrower (S-53), Deep 8-seed floor (S-74b2a) (and VERSION, mid-edit).
- Attribution runs (main vs fix only): Lens and Burrower pass on main, fail with the fix for all foes, pass with it for
  hunters only. The 16-seed hunter rows are the same either way (only hunters are beamed there).
- Try-list: 16 knob tries on the 16-seed run (4 in parallel in scratch copies, ~6 min each), 7 on the 8-seed Deep run;
  every Deep try is negative (D-250). Runs are deterministic (Drift rows identical across tries); Deep Surge swings
  −6…+2 % with any knob, Tracer damage included. B-123 stays open; Q-053 for Design 207.
- Workflow: too little: S-79d1b's spec named one gate run; the smoke runs four hunter / Surge gates. A retune spec should
  list every gate its change reaches (here: Lens, Burrower, Deep 8-seed, the 16-seed run). Noted for Design 207.

## Session 208 — Design: Q-053 / Q-052 closed, S-79d1b2 / S-81 / S-82 specced (v1.14.149, D-253 / D-254)
- Measured Deep `huntrun --no-echo --seeds=32 --v` per seed (scratch copies, ~2 min each): main Surge 0.6 % (sd 11 %),
  main Drift 3.8 % (sd 16 %), hunter-only B-123 fix + tier 3 + Pincer 9 Surge −0.4 % (sd 8 %), + loot 0 +0.9 %. 8-seed
  blocks swing ±3 % (Drift too: one block −0.6 %), so the Deep floor at 8 seeds is a draw; D-250's tries were noise.
  The fix's seeds 1–16 Deep Surge rows read −0.5 % here (D-250 logged the 16-seed run's floor as passing: the build
  re-reads it). Deep Surge hunters cost ~0 on main too: S-79d1b2 retunes on a 32-seed read (≥ 4 %, 2 SE).
- Play-test (390 × 844, new 256 world, map open): 358 px map for 160 cells, the explored blob ~30 px: zoom, not size (S-82).
- Docs: `02` trimmed under its cap (hunters line → new `08-…-3`); `07-…-26` new. Workflow: too little: a gate floor
  without its noise; huntrun prints ± per row in S-79d1b2. Too much: 23 knob tries at 8 / 16 seeds before one 32-seed read.

## Session 207 — Inbox (owner chat): minimap swipe-through (v1.14.148, D-252)
- Owner: a swipe from the minimap should aim (it blocked the right thumb, unlike the left HUD); only a tap opens the map;
  the map should zoom / pan; the top-left info "doesn't look quite right": wants mockups to pick from; a guide to the
  function buttons, not always on. Shipped the first; the other three went to `04-Roadmap-6.md` (in that order).
- Cause: `main.js` put a click listener on `#minimap` with `pointer-events: auto`, so its touches never reached the
  canvas. Fix in `input.js` (tap = ≤ 300 ms, ≤ 12 px, starts and ends on it). `mapview.cjs`: a dispatched swipe from the
  minimap now hits the canvas, forms the aim stick (mag 1.0) and opens nothing; a 450 ms press opens nothing; the desktop
  click uses the mouse at the minimap's centre (and checks the zoom-in cursor). Both fail on v1.14.147 (target
  'minimap', no stick; cursor crosshair). Design 207 moves to the next session (208).
- Screenshot viewed (844×390): the aim stick forms under the minimap, beam aimed down-left. Smoke 804/804.

## Session 206 — Build: S-80 faceted rock (v1.14.147, D-251)
- `src/facets.js` (new), `paintChunk` pass 1 calls it after the fills; `render.js` passes `quality < 2` and clears chunks
  when Low toggles. `tests/facets.cjs` (node + browser): pure, shared border, no facet pixel over open cells, bedrock
  flat, Low = facets-off pixels, paint median; the browser checks fail on v1.14.146 (rock 0 px differ, Low = High).
- Full smoke caught two: the S-19 Spire hexagon contrast (facets lit the core fill 52 → 159: structures now stay flat,
  D-251) and **B-127** (fixed): a reused chunk canvas kept pass 3's round line caps, so a repainted chunk differed from a
  fresh one (audit 99's B-086 guard, 2 stale chunks a seed); `paintFacets` now sets every stroke state it uses.
- Screenshots viewed (Deep, Kiln): facets read as cut crystal in each material's colour; Calx cells keep their own.
- Cost path (D-251): first try clip per colour 3.8 ms; 'source-atop' 7 ms; the per-cell rect clip 4–5 ms; the final
  unclipped top colour + JS-cut runs 2.4–2.8 ms (off 0.8–1.0). Refills and clears batched (one path / row runs).
- `perf.cjs` `VP=phone ONLY=loot` had mined 0 (B-126: the mouse aimed at x 640, off a 390 px phone); fixed, then before /
  after twice: p95 100.1 → 100.0, 133.3 → 133.3 ms; mean 72.5 → 67.3, 76.9 → 74.3 (noise; within the +10 % budget).
- Smoke 803/803 (facets paint median 2.7 ms, off 0.9, round 1).
