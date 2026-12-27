# 04 — Roadmap, part 12: Debt (continued)

Continues the Debt list of `04-Roadmap-9.md` (7.6 KB at audit 424). Audits add here; fixes are marked ✅ in place.

## Debt
- **Audit 424** (sweep in-session, D-232: S-117c, S-119a / b, the bots of D-511). No bug in play. The Kiln's Burrower cost a Drift miner more than a Surge one: fixed (D-514). Open, all one cause, the bots' trip
  (**Build 425**): with every bot banking its whole hold (`whole: true`, bite 3),
  - `biomefoe` Kiln, 32 seeds: Drift 0.896, **Surge 0.980** (0.85–0.95; gap 0.085, ≤ 0.05). `BURROW_DMG` 30 instead of 22 reads 0.952: a little more is needed. Shoal passes (0.886 / 0.917).
  - `echobot --orders`, 48 seeds × 2 sets: only the level 2 **Drift share 39 %** (15–35 %) misses. It isn't what the Echo guards: with hunters off it is 39 % too. It mines too much; Surge 26–30 %.
  - `pacerun` Drift: **40 of 48** seeds without a wait over 3 min (≥ 41 needed; median 147 s, Surge 48 of 48). S-113a's one-seed check (seed 2) must then be pooled: over seeds 1–8 the wait
    with refract ÷ without is 0.68 / 0.69.
  - `huntrun` passed on it at Design 422, before the bite changed.
- `docs/06` D-n against the code: D-509 … D-513 checked, all match.
