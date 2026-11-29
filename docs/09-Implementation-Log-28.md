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

## Session 205 — Build: S-79d1b B-123 fixed, Surge hunter cost back in band (v1.14.146, D-250)
- **B-123** (fixed): `castBeam` / `pulseFoe` skip a foe only when t < −NOSE and hit at t = max(0, t). `beam.cjs` check
  (foe 1 / 6 px ahead takes Focus + a full Pulse, 14 px behind takes neither) fails on v1.14.145, passes after.
- Try-list (`huntrun --no-echo --decoy --feint --weave --seeds=16`, 4 runs in parallel, ~6 min each, 16 tries): with the
  fix only, pooled 10.1 / 5.7 % (1.78). Single knobs all failed (D-250 lists them); `HUNTER_TIER_MAX` 3 + `PINCER_DMG` 9
  passes cost (0.955), floor, ceiling, Decoy (1.054) and Feint. Runs are deterministic (Drift rows identical in every try).
- Observed: Deep Surge's cost moves −2.4…+1.6 % with any knob, Tracer damage included (chaos, not a trend): the Deep
  floor is a knife-edge (Q-052). The Weave line got worse: Surge saving −24.9 % (was −2 % before the fix).
- Workflow: copying `src tools tests` into scratch dirs ran 4 knob tries at once on 4 cores; worth keeping for tuning.
