# 06 — Decisions, part 76

Continues `06-Decisions-75.md` (part 75 full after D-515). Same rules: supersede, never silently edit.

## D-516 — Build 425: the hunters' gate banks the whole hold; hunters far out hit 6 less a ring
- **`runBot`'s mine route now empties the hold unasked** (`whole` is on by default), and `huntrun` takes it. `biomefoe`, `echobot`, `pacerun` and the Anomaly check in `surgebot.cjs` still say `whole: false`:
  each of them misses on the new trip (`04-Roadmap-12.md`).
- **`HUNTER_FAR_DMG` 4 → 6** (supersedes D-265's number). D-511 said `huntrun` passes on the whole trip; it doesn't: Drift ÷ Surge 0.748 pooled over 32 seeds (0.8–1.25), Kiln alone 0.62, so the
  far rings charged Surge too much. 5 → 0.767, a miss, and its Decoy half fails; 6 → 0.830, and 0.967 with the Decoy and Feint halves passing. A Tracer in the Kiln now hits for 2, in the Shoal for 8, in the Deep still for 14:
  out there the hunters' price in Surge is the fight's time.
- **The Burrower's lunge stays 22,** though its own gate wants more on the whole trip (Surge 0.980; 0.927 at a lunge of 50). Tried at 50 it broke two others: Temper's Surge ÷ Drift fell to 0.80, and the Echo's added gain
  went from 1.42 to 1.72 × Surge's (≤ 1.5); at 36 still 1.57. The Echo's own number has to move first. Rejected: shipping the lunge and leaving the Echo's gate red.
- **The Kiln gate runs on 32 seeds in smoke,** not D-155's 8: one number read 0.956 on 8 seeds and 0.934 on 32. The bounds didn't move.
