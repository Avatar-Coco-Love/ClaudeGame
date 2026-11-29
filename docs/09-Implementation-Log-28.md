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
