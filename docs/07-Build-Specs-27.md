# 07 — Build Specs, part 27: S-79d1b3 (Design 212, D-258)

Continues `07-Build-Specs-26.md`. S-79d1b3 replaces S-79d1b2 (`07-…-26`; its fix and gate list stay, its knob list and
4 % bar are retired). Queue after it: S-79d2 (`07-…-24` + the `07-…-26` add-on), then S-81 Guide, S-82 map zoom (`07-…-26`).

## S-79d1b3 — B-123 fix for hunters, the floor reads "no face pays" (D-258)
- **Built** (Build 213, v1.14.154, D-259): every gate below passed; main passes the power check too, so it gates.
- **Fix (as S-79d1b2):** `beam.js` castBeam and pulseFoe: a hunter (in `game.hunters`) with t0 ∈ [−NOSE, 0) is hit at
  the nose (t = max(0, t0)); every other foe keeps t ≥ 0. The `beam.cjs` check from Build 211 (a hunter 1 / 6 px ahead
  takes Focus and a full Pulse, one 14 px behind neither, a Glitch on the core neither). Fails on today's code.
- **Base, no other knob:** `HUNTER_TIER_MAX` 3, `PINCER_DMG` 9 (D-250's set). No hp multiplier, no Tracer change.
- **Floor (huntrun, D-258):** a face passes when its time cost > −2 SE (the per-row ± from `huntstat.mjs`); a row
  with one seed keeps today's > 0. Prints `floor (every face > −2 SE in every ring)`, and the worst face as
  `deep surge −0.4 % (−2 SE −4.1 %)`. The Decoy and Weave floors stay > 0 (pooled, already have power).
- **Power (new, full run only):** with all three rings, each mode's pooled cost ≥ 2 SE, the SE from per-seed pooled
  hauls (sum over rings per seed, then `spread`). Printed on the pooled line; part of `cost` in the gate line.
  First run it on main: if main fails it, ship it as a report line and log why (no gate that main fails).
- **Tests:** `tracer.cjs`: the floor on a fixed input (a face at −1 SE passes, −3 SE fails, a one-seed row needs
  > 0) and the power line's shape; both fail on today's huntrun (no −2 SE rule). Keep every S-74 / S-77 / S-78 check.
- **Gates to read before smoke, in `09`** (D-253 list): S-64 `eventrun --call`, `biomefoe` ×3, `echobot --orders`,
  Deep 8 and 16 seeds, the full 16-seed run (band, floor, ceiling, power, Decoy, Feint), `--why`, `--seed` runs,
  `bossrun` ×2. Also read Deep reach at 32 seeds (Q-055, report). Any gate red: nothing merges, Design takes it.
- Cut: knob tries past the base (D-258: they read the outer rings, not the Deep), a Deep-only rule, a 64-seed smoke run.
