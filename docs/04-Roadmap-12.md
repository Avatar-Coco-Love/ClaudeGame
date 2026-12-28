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
  - ✅ **`echobot --orders`: S-120a** (`07-Build-Specs-66.md`, D-518, D-519; Build 428): Focus 0.5 / 0.55 / 0.6 with Auto's check 0.1 s and hold 1.2 s passes on 144 seeds. The old 48-seed trials that stood here (Focus 0.6 "breaks" the
    guard; 0.4 and 0.45 at level 0) were luck: the damage line swings 0.88–1.26 on 48.
  - **`biomefoe` Kiln: specced, S-120b** (Build 433): lunge 28, bite 1, a kill pays its belly only; not a harder lunge (it breaks Temper and doubles a mid build's deaths). All trials: the table in the spec.
  - **`temperrun` fails on seeds 33–64 as shipped** (0.826; one seed out 0.77); 0.920 over 96. To 96 seeds, in S-120b.
- `docs/06` D-n against the code: D-509 … D-513 checked, all match.
- **From the playtest of session 429** (an AI tester on a desktop; `archive/2026-12-28-playtest-ai-desktop.md`, D-520). Open:
  - **S-121, the corner slide at flying speed** (`07-Build-Specs-67.md`): B-193, the playtest's biggest friction: Up pressed 12 px past a side tunnel is a dead stop, fixed in a prototype, two gates to read first. Build 431, before S-120b.
  - **The map opens too wide early.** It always shows 160 cells; a new world's explored blob is ~30 px of 358 (D-254). Idea: open on the explored box + 8 cells, 64 to 160 a side; ⌖ goes back to it, zooming out still
    reaches 160. The catch: past one 64–74-cell radius the Spire band (S-112b) leaves the picture, and it is there to say how far. A Design session picks (432), not a fix in passing.
  - **Early Surge:** measured, not retuned. A miner that never upgrades, 48 seeds × 8 min: 6 die (first hit at 37 s, lowest hull 32); one that never shoots back: 14. Ask it in the second play-test round (D-505).
