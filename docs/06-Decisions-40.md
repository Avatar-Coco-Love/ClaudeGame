# 06 — Decisions log, part 40

Continues `06-Decisions-39.md` (part 39 neared the 8 KB cap at D-260; same rules: supersede, never edit; list rejected
alternatives). D-261 on.

## D-261 — Q-055 closed: smoke's hunter reach gate reads 32 Deep seeds, not 8 (Audit 214); B-129 fixed
- Read (main v1.14.154, `huntrun --rings=deep --no-echo --seeds=32`, 53 s): where the ghost gives up, Tracers reach 82 %
  of 110 (≥ 80, ok); all Tracers 80 % of 178, ghost 38 %. Before: 79 % of 117 (Build 211 main), 74 % of 47 (the base).
  Reach moved 74 → 90 % with tuning at 32 seeds while the 8-seed line passed each time: the 8-seed read is a lucky draw.
- So the smoke run behind the reach check (and its pooled / hull-debt / ± format checks) is the 32-seed one. Main passes
  it (Q-055's condition). The bots are seeded sims, so 82 % is the same every run (not flaky), only thin: a tune that
  costs 3 of 110 reaches fails it, which is the point. `huntrun`'s own default stays GATE_SEEDS 8 (B-092 / D-155).
  Supersedes D-200's 8-seed smoke reach run (the 80 % / 30 % lines stand).
- B-129: the HUD card's "+n" (D-255) took the run's base as the bank before its first change, so a spend in the run
  (craft, Lens, a buy during a streamed or Relay deposit) cut the gain or hid it. A drop now lowers the base by the drop.
- Rejected: a 32-seed run beside the 8 (+53 s of smoke for the same check), report-only (main passes it; D-258's rule:
  gate where a sign is real), 64 seeds (> 2 min), a looser 75 % bar (weakens a check).
