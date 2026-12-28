# 09 — Implementation Log, part 55

Continues `09-Implementation-Log-54.md` (part 54 at 7.2 KB after session 426). Newest at the end.

## Session 427 — Design: the last two bot gates (v1.40.368, D-518)
- Method: a scratch copy with the numbers read from the environment, one line of output a seed, then every set of 48 (or 32) beside the pooled value and the spread of 400 random draws. ~10900 Echo runs, ~3700 creature-gate pairs, ~830 Temper pairs.
- **The gates were noisier than the changes tuned on them.** Two of the last sessions' findings didn't survive two more sets of seeds (Focus "breaks" the guard; the lunge "takes from the Echo"). They cost Builds 425 and 426 about 40 runs.
- **What does move things:** the Echo's share, its Focus; the added gain, the hold after a fight; the Kiln in Surge, the loot of a kill as much as the lunge; Temper, any harder lunge.
- **A paper winner failed an old check:** a hold of 1 s reads best in every line, and the range-edge check (S-69) shows 9 switches in 10 s. Found by running `echoorder.cjs` on the scratch copy; 1.2 s took one more run. Run a candidate's own test file before
  writing it into a spec.
- **A mid build dies 1.3 times in 20 min in the Kiln** in Surge (as shipped, `temperrun`'s start). No gate reads deaths there; S-120b's table does.
- Read for cuts: `01`, `03`, `04`: nothing left unbuilt but the two specs and the owner's steps; the open questions all wait on play-testers.
- Viewed: the Research tab with the new Focus row (1000 × 700; 320 × 568 Large passes its fit check). No bugs in play. No gameplay code.

## Session 428 — Build: S-120a, the Echo's level 2 and its guard (v1.40.369, D-519)
- `config.js` three numbers; `echobot --orders` split into `orderSet` (one base's runs) and `ordersGate` (pools the sets, the verdict), three worker threads: 6 min wall, 18.5 CPU-minutes, cached after.
- **The build reproduces the spec exactly:** level 2 Drift share 33.9 %, Surge 22.7, Auto ÷ Mine 0.992, Auto ÷ Defend 0.971, Drift ÷ Surge 0.898, added 1.339; level 0 1.002 / 0.963 / 0.875 / 1.281; the per-base lines too.
- Proved: on the old numbers four checks fail: both of Focus, Auto's return to Mine (1.98 s), and the gate (Drift share at level 2 40.1 % on 144 seeds, the only line over; as the spec had it).
  At a hold of 1 s the range-edge check gives 9 switches (needs 1). An `echobot` that asks for `whole: false` again fails `surgebot.cjs`.
- Viewed: the Research tab, 1000 × 700 (Focus "× 0.6", MAX); the 320 × 568 Large row "× 0.5 → × 0.55" passes its fit check. No bugs in play.
