# 04 — Roadmap, part 12: Debt (continued)

Continues the Debt list of `04-Roadmap-9.md` (7.6 KB at audit 424). Audits add here; fixes are marked ✅ in place.

## Debt
- **Audit 424** (sweep in-session, D-232: S-117c, S-119a / b, the bots of D-511). No bug in play. Everything it left open came from the bots' trip. On the whole trip:
  - ✅ `huntrun`: on it since Build 425 (D-516: `HUNTER_FAR_DMG` 6).
  - ✅ **The far Anomaly and `pacerun`** (Build 426, D-517: `ANOMALY_CARGO_MUL` 1.2, `TRACER_TAKE_HOLD` 0.43; S-36's check counts worth). Drift, seeds of 48 with no wait over 3 min (≥ 41), on 1–48 / 1001–1048 / 2001–2048:
    - as shipped before 40 / 33 / 36; Anomalies off 45; Ballast × 1: 42 / 44, 1.1: 40 / 42 / 42, 1.15: 41 / 40 / 46, 1.2: 40 / 41 / 46, 1.25: 39 / 39, 1.3: 42 / 37 / 44, 1.75: 34 / 29, 2: 28 / 23;
    - the take 0.3 with 1.2: 44 / 43 / 44, but `huntrun` fails (a mid build's hold of 80 is under it; ≥ 0.425 keeps it whole); half of what a hold has past 10 slots, with 1.2: 43 / 43 / 42 (a second number; not needed);
    - no help: `REFRACT_RATE` 10, the beam at 1.25 or 2, the reach at 1.5 or 3, a recharge of 900 s, `ANOMALY_D` (three layouts: 43 / 39, 43 / 39, 34 / 39).
    - **The gate still sits at its bound** on seeds 1–48 (41 of 41 needed; 89 % over 144). A miss there after another change: read 1001–1048 and 2001–2048 before touching a number.
  - **`biomefoe` Kiln, after the Echo.** Drift / Surge with a lunge (`BURROW_DMG`) of 22: 0.896 / 0.980; 36: – / 0.934 (64 seeds: 0.887 / 0.941, a gap of 0.054, ≤ 0.05); 40: – / 0.939 (64: 0.943); 50: – / 0.927 (64: 0.929). Bite 2 and lunge 36:
    0.945 / 0.934. But a harder lunge takes from the Echo in Surge (its added gain, Drift ÷ Surge, ≤ 1.5): 36 → 1.57, 50 → 1.72, with either bite; and at 50 Temper reads 0.80. So the Echo's number first, then the lunge.
  - **`echobot --orders`,** 48 seeds, on the whole trip: the level 2 Drift share is 39 % (15–35 %); it is the digging (hunters off: the same; reach 5 at every level: the same). Tried on Echo Focus (now 0.5 / 0.7 / 0.9):
    - 0.5 / 0.65 / 0.8: 38 %; 0.5 / 0.6 / 0.7: 36 %, and the added gain 1.52 (≤ 1.5);
    - level 2 at 0.6: 33 / 34 % on two sets of seeds, but then Auto takes 1.15 × Defend's damage (≤ 1.1) on the first set, and at level 0 with 0.4 1.105 ×, with 0.45 1.187 × on the second. A second number is needed: the guard's own (`ECHO_AUTO_S`, `ECHO_AUTO_HOLD`).
- `docs/06` D-n against the code: D-509 … D-513 checked, all match.
