# 04 — Roadmap, part 12: Debt (continued)

Continues the Debt list of `04-Roadmap-9.md` (7.6 KB at audit 424). Audits add here; fixes are marked ✅ in place.

## Debt
- **Audit 424** (sweep in-session, D-232: S-117c, S-119a / b, the bots of D-511). No bug in play. Everything it left open has one cause, the bots' trip. On the whole trip:
  - ✅ `huntrun`: on it since Build 425 (D-516: `HUNTER_FAR_DMG` 6).
  - **The far Anomaly and `pacerun` (Build 426).** One cause: a site lures the bot into the Deep, and it goes on mining there with the bigger hold, where hunters rob it. Of 19 long waits traced, 14 were such trips (89–149
    cells out, 6–110 items lost). `surgebot.cjs`' S-36 check on the whole trip: anomalies *cost* the haul (Drift × 0.81, Surge × 0.92; ≥ 0.95 needed). `pacerun` Drift, seeds of 48 with no wait over 3 min (≥ 41), seeds 1–48 / 1001–1048:
    - as shipped 40 / 33; Anomalies off 45 / –; hunters off 45 / –;
    - `TRACER_TAKE_HOLD` 0.45 → 0.25: 40 / 35, 0.20: 43 / 37 (below 0.243 it also changes the full build, so `huntrun` moves);
    - `REFRACT_RATE` 12 → 10: 40 / –; with the take at 0.25: 10 → 40 / 37, 8 → 39 / 38. The price of ▲ isn't it.
    - Not tried: `ANOMALY_D` (how far out the sites lie), `ANOMALY_CARGO_MUL`. S-113a's one-seed check (seed 2) must then be pooled: over seeds 1–8 the wait with refract ÷ without is 0.68 / 0.69.
  - **`biomefoe` Kiln, after the Echo.** Drift / Surge with a lunge (`BURROW_DMG`) of 22: 0.896 / 0.980; 36: – / 0.934 (64 seeds: 0.887 / 0.941, a gap of 0.054, ≤ 0.05); 40: – / 0.939 (64: 0.943); 50: – / 0.927 (64: 0.929). Bite 2 and lunge 36:
    0.945 / 0.934. But a harder lunge takes from the Echo in Surge (its added gain, Drift ÷ Surge, ≤ 1.5): 36 → 1.57, 50 → 1.72, with either bite; and at 50 Temper reads 0.80. So the Echo's number first, then the lunge.
  - **`echobot --orders`,** 48 seeds, on the whole trip: the level 2 Drift share is 39 % (15–35 %); it is the digging (hunters off: the same; reach 5 at every level: the same). Tried on Echo Focus (now 0.5 / 0.7 / 0.9):
    - 0.5 / 0.65 / 0.8: 38 %; 0.5 / 0.6 / 0.7: 36 %, and the added gain 1.52 (≤ 1.5);
    - level 2 at 0.6: 33 / 34 % on two sets of seeds, but then Auto takes 1.15 × Defend's damage (≤ 1.1) on the first set, and at level 0 with 0.4 1.105 ×, with 0.45 1.187 × on the second. A second number is needed: the guard's own (`ECHO_AUTO_S`, `ECHO_AUTO_HOLD`).
- `docs/06` D-n against the code: D-509 … D-513 checked, all match.
