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

## S-85 — The Weave refund; M20 closes (D-264) → v1.15
- **Rule (`weave.js`):** a woven cell that opens by itself (age ≥ `WEAVE_LIFE_S`) adds `WEAVE_COST` ◆ to cargo if
  cargo has room, else nothing. A cell broken by any beam, retired by the `WEAVE_MAX` cap, or cleared by a death / a
  New Cycle / a load is not refunded. Same in Drift and Surge. No save change (woven cells are never saved).
- **Feedback:** the refund shows as a Shard pickup glint at the cell (no toast; the HUD card's "+n" already counts it).
- **Tests (`weave.cjs`):** a cell left 45 s gives 1 ◆ back; one beamed open gives none; full cargo gives none and keeps
  cargo at the cap; the cap-retired oldest gives none; Drift = Surge. Each fails on today's code.
- **Read once, in `09`:** `huntrun --no-echo --weave --seeds=32`, per ring in parallel: the Weave line (report) and
  its floor (pooled cost with the Weave > 0 each mode) and sealed-then-reached > 0. Not a gate (D-264).
- **Close:** `huntrun`'s Weave comment and gate word say "report (D-264)"; `VERSION` → 1.15.<n>; `04` M20 ✅; `02`.
- Cut: refunding to the bank (it was carried), a refund on the cap retire (a free reposition).

## S-86 — The far rings' Surge price; the hunter band reads 32 seeds (D-265)
- **Built** (Build 221, v1.15.162, D-269): the damage −4 knob passed; take +6 failed the 16-seed Decoy line.
- **Tool first:** `huntrun` prints the pooled band's bootstrap 90 % interval over seeds (4000 draws, a fixed salt;
  report), beside `Drift / Surge`. `tracer.cjs`: its shape on a fixed input; fails on today's huntrun.
- **Knobs, one at a time, 32 seeds, all rings** (scratch copies, 4 rings / modes side by side), in this order: a Drift
  take step past the Deep (`TRACER_TAKE` + 6 / 12 a ring step, mirrors Surge's tier step), then Surge contact damage
  past the Deep −2 / −4 a ring step. Stop at the first whose band is 0.8–1.25 **and** whose 90 % interval overlaps it,
  with floor, ceiling, power and reach all passing at 32 seeds and the 16-seed Decoy / Feint lines still PASS.
- **Gate move:** with a knob in, smoke's pooled band / floor / ceiling / power read a 32-seed all-ring `--no-echo` run
  (Decoy / Feint stay on the 16-seed run). Time it; if smoke grows > 4 min, drop the 16-seed Deep run it replaces.
- None passes: ship the interval line only, log the rows, Design takes it (no bound loosened).
