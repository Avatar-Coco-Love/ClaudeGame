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

## D-517 — Build 426: Ballast 20 %, and the Anomaly check counts worth, as the pay gates do
- **`ANOMALY_CARGO_MUL` 1.5 → 1.2** (supersedes D-101's number), and `TRACER_TAKE_HOLD` 0.45 → 0.43. `pacerun` now runs on the whole trip. A hold half as big again is half as long again between two upgrades: seeds with no
  wait over 3 min in Drift (≥ 41 of 48), on 1–48 / 1001–1048 / 2001–2048: as shipped 40 / 33 / 36; 1.2: 40 / 41 / 46; with 0.43 too: 41 / 41 / 46 (128 of 144, 89 %; ≥ 85 % asked). The other 1.x tried: `04-Roadmap-12.md`.
- **The S-36 check reads the haul in ◆-worth** (`worthMin`, `ORE_WORTH`), its bounds as they were (0.95–1.30, Drift ÷ Surge 0.8–1.25). It counted items, a ▲ as one ◆, and left banked ● ≈ ⬟ out: a trip into the
  Veil or Deep brings fewer, dearer ones. No number of ours could pass it: × 0.80 / 0.85 with all three buffs doing nothing, 0.87 / 0.93 with a beam × 4. By worth: doing nothing 0.985 / 0.991 (24 seeds), as
  shipped 1.110 / 1.081, now 1.092 / 1.057 in the gate. D-516's "an Anomaly costs a miner more than it gives" was this count, not the game. The items ratio is still printed.
- **S-113a's one-seed check is pooled** inside `pacerun`: of 16 seeds, under half as many wait over 3 min with refract as without (Drift 2 against 12, Surge 0 against 7). The factor (half) is the old one.
- Rejected: moving the sites (`ANOMALY_D`): a save keeps its taken sites by index, and lairs, vents and veins are placed round them, so old worlds would change; and it didn't help (43 / 39 at best). `TRACER_TAKE_HOLD` 0.3:
  the pace reads 44 / 43 / 44, but a mid build's thefts shrink too and `huntrun` fails (Drift ÷ Surge 0.571). `ANOMALY_CARGO_MUL` 1 (42 / 44): a buff that does nothing.
