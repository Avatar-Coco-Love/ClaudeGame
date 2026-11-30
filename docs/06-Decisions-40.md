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

## D-262 — S-79d2: the Weave bounds stay a report; M20 stays open, Design 217 takes Q-052 (Build 215)
- Read (main v1.14.155, `huntrun --no-echo --weave --seeds=32`, 4.5 min): saving Drift −31.9 %, Surge −24.5 % (> 0
  each: FAIL), band n/a; floor (cost with the Weave > 0) and sealed-then-reached 215 ok. The 16-seed gate run with
  `--weave`: −7.4 / −24.9 %. The add-on's knobs, each at 32 seeds: `WEAVE_LIFE_S` 30 −26.8 / −28.3 %, 60 −41.4 / −23.4 %;
  `WEAVE_BOT` 3 −30.1 / −39.1 %, 8 −65.5 / −34.3 %. None in band, so (D-253 add-on) nothing is loosened or tuned.
- New report (huntrun, not gated): the saving with the laid cells' ◆ refunded: Drift 7.0 %, Surge 3.2 % (32 seeds).
  So ~27 ◆ a run is most of the loss; even free, the bot's first-sight seal saves little, and twice as much in Drift.
- So: the bounds are not joined to smoke (a failing gate cannot merge; a loosened one is forbidden); M20 is not closed
  and VERSION stays 1.14. Design 217 takes Q-052 again with these rows. The queue's S-81 / S-82 go first (Build 216).
- Rejected: gating the floor + sealed parts only (the saving is the point of the bound), `WEAVE_COST` 0 (a free wall,
  D-237 prices it), a smarter bot rule in this slice (a new skill; Design decides), closing M20 anyway.

## D-263 — S-81 Guide built: beside Settings, unlocks from the live world or the save (Build 216)
- `guide.js` (text in JS), `#guide` built like Settings. Guide sits **beside** Settings in one title row, not under it
  (the spec's "under"): the title stays as tall as before on short landscape phones (`touch.cjs` reads that title).
- Unlocks: `guideState(src)` reads a live Game, else the stored save, else nothing (a fresh player: five dim cards).
  ✦ counts as unlocked once anything placeable was carried, placed, or the Lure built. Later ores: the HUD's own rule.
- Guide text is 13 px × `--ts` (Large on: 15.6), so the spec's "Large ≥ 15" holds; 12 px × 1.2 would read 14.4.
- Rejected: static HTML cards (rebinds and unlocks need code anyway), a Guide row inside Settings (one more row on a
  sheet D-256 already filled at 320 × 568), naming where a button unlocks (the spec: no spoilers).
