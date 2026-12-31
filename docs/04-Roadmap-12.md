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
  - **`biomefoe` Kiln: specced, S-120b** (Build 435, numbers read again in Design 432: `07-Build-Specs-68.md`): lunge 28, bite 1, a kill pays its belly only, a visit every 16–24 s; not a harder lunge (it breaks Temper and doubles a mid build's deaths). All trials: the table in the spec.
  - `temperrun` failed on seeds 33–64 (0.826; one seed out 0.77). With the pinned stick fixed (B-194) it passes on all three sets: 0.981 / 0.917 / 0.938 (audit 430). 96 aren't enough either (as shipped 0.741 / 0.930 / 0.941): 288, in S-120b (D-525).
- `docs/06` D-n against the code: D-509 … D-513 checked, all match.
- **Audit 430** (sweep in-session: S-120a, D-516 … D-520, the gate tools). **B-196**, **B-197** fixed (D-521). Every noisy gate read on three sets of seeds as shipped:
  - `pacerun` 41 / 40 / 46 of 48 in Drift (needs 41; 88 % pooled). `biomefoe` Kiln and Shoal, Crucible, Gyre: pass on all three.
  - `wanderrun`: gifts 137 / 131 / 133 of 144, band 0.955 / 1.102 / 0.903 (0.9–1.1): the second set fails, by a hair and by one visit that never came. ✅ 72 seeds, and the bot no longer shoots the star it follows (D-522).
  - `bossrun --boss=anti`, 32 seeds a set: 0.718 / 1.030 / 0.969. The miss is one Drift run (seed 15): each bore had opened the rock within the bot's 3.4 cells, so nothing near was left to pin it in; its last 15 of 150 hull stood 15 min.
    Farther spots didn't help (pinned past the beam). A player walks off, it heals and the rim grows back: about 1 fight in 96. ✅ The bot walks off and comes back in now (D-522). Open for a player: ask it in the play-test round before touching a rule.
  - The Triad's bot still loses 2 of 192: Drift seed 84 (a corner at the ring's edge), Surge seed 88 (a lair by the world's edge, no deep rock).
  - ✅ (435: 1.09 × on the mean, 34.7 against 31.8 ms; the median moves in whole steps) `tools/perf.cjs` reads the pack at 1.49 × the Deep's median frame here (≤ 1.1 ×); its frames are steps of 16.7 ms on this software renderer, and its draw is 6.2 ms. Read it again in audit 435.
- **Build 431** (S-121, D-522, D-523).
  - ✅ The Decoy gate (`huntrun --decoy`) read 16 seeds and couldn't: on six sets of 16 (from 1, 17, 33, 49, 65, 81) Drift ÷ Surge saving (0.8–1.25) was 1.051 / 0.757 / 1.586 / 0.857 / 0.430 / 0.950 on the old movement, 0.723 / −0.079 / 0.568 / 1.263 /
    1.218 / 1.417 on the new. On all 96 both pass. It reads 96 now, same bounds (Q-084).
  - Open: **a Wanderer's visit now reads 1.19 / 1.17 / 1.13 × mining** (72 seeds from 1 / 73 / 145; bound 1.2; 1.19 on the old movement too): the pay (`WANDER_PAY`) was set
  with a bot that lost 7 % of its visits to its own beam. The Hearth's visits give 1.3–2.1 ×, the Veil and the Deep 1.0–1.2 ×. A miss there: read the other sets first, then the Hearth's pay.
- **From the playtest of session 429** (an AI tester on a desktop; `archive/2026-12-28-playtest-ai-desktop.md`, D-520). Open:
  - ✅ (Build 431, D-522) **S-121, the corner slide at flying speed** (`07-Build-Specs-67.md`): B-193, the playtest's biggest friction: Up pressed 12 px past a side tunnel is a dead stop, fixed in a prototype, two gates to read first. Build 431, before S-120b.
  - **The map opens too wide early: specced, S-122** (`07-Build-Specs-68.md`, D-524; Build 433): it opens on the explored box, 64 to 160 cells, and names the Spires' distance in words when their rings are out of the picture.
  - **Early Surge:** measured, not retuned. A miner that never upgrades, 48 seeds × 8 min: 6 die (first hit at 37 s, lowest hull 32); one that never shoots back: 14. Ask it in the second play-test round (D-505).
- **Audit 435** (sweep in-session: Build 434, the save and title code, S-121). B-202 … B-206 fixed (D-529). Open:
  - ✅ (443) **Every toast sent while a sheet is open is hidden under it** on a phone ("Deposited", "Lure built …"). Only the mode switch was fixed. Give the sheet a line of its own with step 5's small faults (S-123's card never opens over a sheet).
  - ✅ (439) `tests/saveformat.cjs` does nothing when run alone (no runner; `smoke.cjs` calls it). Worth one line in Build 436, which will change it.
  - ✅ (443) B-200, B-201 (F-6, F-7).
- **Audit 439** (sweep in-session: S-123, F-4, F-5, `back.js`, `input.js`, the Log's store). B-209 … B-211 fixed (D-534). Open:
  - ✅ (449, B-215) Settings in two tabs.
  - **A first find's card is spent as it opens:** a page closed under it never shows it again (the Log keeps its text). Leave, unless a player asks.
  - ✅ (440) `main.js` stood at 599 of 600 lines: the ending's block is `endcard.js` now (580).
  - ✅ (443) The toast under a sheet (audit 435).
- **Build 443** (D-540). ✅ (444) The Burrower's rumble and the Triad's Heart tone on a phone (B-213). ✅ (444) The second kind of locked vault's card (B-212).
- **Audit 444** (sweep in-session: Build 443, S-124, S-125, the drones; D-541). Open:
  - **The boss layer and the Kiln's Surge music on a phone:** −86 and −77 dBFS through a small speaker (the Veil's music: −62). Mood, not news. Give them a thin voice if a player misses music at a boss.
- **Audit 449** (sweep in-session: builds 445–448; D-546). B-215, B-216 fixed. Open:
  - **A bolide picked up by accident** (Q-062, Design 452): it latches on a touch and nothing lets it go but the Nexus or a death. The mining bot hung on one 244 times in 32 runs.
  - ✅ (450) **Arc Beam's own row** says "2 more" while Arc Jumps under it may say 3 or 4. "hits jump to more of the same ore or creature" goes in with the next build that reruns the gates anyway (`config.js`): S-129.
