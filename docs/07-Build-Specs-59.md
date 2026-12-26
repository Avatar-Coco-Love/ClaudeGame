# 07 — Build Specs, part 59: M42 the steady glow (Design 392, D-469)

Continues `07-Build-Specs-58.md` (M41 the way out). One PR each (D-063); each slice usable end to end (D-139).

**Design 392 play-test** (v1.35.332, Q-083: fun, engaging, relaxing, challenging, rewarding). iPhone 12 touch 390 × 844,
clean profile: title → "New here?" → Tutorial (lessons 1–6, then "Tutorial complete" with New World) and → Skip (a
scripted greedy miner for 4 min). Screenshots viewed; no page errors. Then a headless probe (scratch: a greedy miner
banks when full and buys every affordable Core Matrix row at the Nexus; 15 game-minutes, seeds 1–3, both modes):
- **Rewarding is the weakest word.** All 12 ◆-only rows (levels 0–1) are bought by **1.1–1.8 min**; from level 2 every
  row needs ▲ (`upgradeCost`), and ▲ grows only past 32 cells (D-454). Then nothing can be bought: the **longest gap
  between two upgrades in the first 15 min is 8.8 / > 13.8 / > 13.8 min (Drift) and 6.5 / 8.3 / > 13.9 min (Surge)**,
  while ◆ piles up with no use (phone run: 167 ◆ at 4 min; probe: 443–496 ◆ at 15 min). A hint-following variant
  (after the wall, mine only ▲, head out) banked its first ▲ 3.4–6.7 min after the wall on 3 of 6 seeds, none on 3.
- **B-178:** at 4 min the hint slot read "Anomaly — fly into it" while the ▲ wall stood: the anomaly line outranks
  `prismWallHint` in `hint()` (main.js), so the one line that says where ▲ grows was hidden.
- **Fun / relaxing / challenging read well:** the carve-and-haul loop reads on a phone; Drift has no hostiles and music;
  Surge's Wake fails 94 % at a start build (surgebot, 4 seeds), so the challenge is there and opt-in. **Feel on a phone:**
  the game never vibrates (`navigator.vibrate` unused); an Android build without haptics feels flat in the hand.
- **Play Store:** nothing left to build before the owner steps (Q-067, Q-068, the Play Console: `11`).

## S-113a — refract: ◆ can pay the ▲ part of an upgrade (first; no save change)
- `config.js` `REFRACT_RATE = 12` (◆ per ▲). A Core Matrix row (normal levels only, not Overdrive) that is short only of
  ▲ shows a second price "or n ◆" (n = its ◆ + 12 × the ▲ it lacks); tapping it buys the level, paying the bank's ▲
  first and the rest in ◆. `game.buy(id, { refract: true })`, `canRefract(g, id)` in `prismwall.js`; both modes alike.
  Spires, crafting and Nexus Development never take refracted ◆ (only the Matrix row's own price).
- B-178: the ▲ wall line outranks the knot / temper / heat / anomaly lines and reads "Prisms ▲ grow past 32 cells out,
  in the Veil · or refract ◆ at the Nexus" (the Surge suffix kept); the Guide's Core Matrix paragraph says the same.
- Why 12: a level 2 row (23 ◆ + 3 ▲) then costs 59 ◆, ~1.5 min of start-build mining (~40 ◆ / min); a ▲ cell in the
  Veil pays 1–2 ▲ = 12–24 ◆ for one cell, so going out stays the far better trade (D-454's push stands).
- Checks (`prismwall.cjs` or a new `refract.cjs`): a planted wall (all rows at level 2, bank 200 ◆ 0 ▲) shows "or 59 ◆",
  buying it leaves 141 ◆ and level 3; with 2 ▲ banked the price is 23 + 12 = 35 ◆ and the bank's ▲ go to 0; no price
  shown with too few ◆ or on an Overdrive level; the hint line wins over an anomaly in range; `textsweep.cjs` the row at
  320 × 568 Large. Probe check (`tools/pacerun.mjs`, new): the scratch probe above, seeds 1–6 × both modes, prints the
  longest upgrade gap in the first 15 min; expected ≤ 3 min on every seed (fails on the old code: 6.5–13.9).

## S-113b — the core in your hand: haptics on a phone (no save change; settings only) — built (D-472)
- `src/haptics.js` `buzz(kind)`: `navigator.vibrate` when it exists and input is touch and Settings "Vibration" is on
  (default on; a settings key, not the save, so no format change). Kinds and patterns (ms) in `config.js`: cell broken
  8 (at most one per 90 ms), deposit 15, upgrade [30, 40, 30], hit taken 40, Spire relit [60, 50, 120]. Same in both
  modes (Drift never takes a hit). Reduced motion does not turn it off (its own toggle).
- Settings row "Vibration" under Volume / Music (touch devices only; hidden where `navigator.vibrate` is missing).
- Checks (new `haptics.cjs`, Playwright touch context with `navigator.vibrate` stubbed to a log): mining 3 cells logs
  ≤ 3 short buzzes and never two within 90 ms; a deposit, an upgrade, a hit each log their pattern; Vibration off logs
  nothing; a desktop mouse context logs nothing; the setting survives a reload.

## S-113c — the reward gate (closes M42 → the next minor, D-499; no save change)
- `tools/pacerun.mjs` becomes a smoke gate (cached like the others, D-455): seeds 1–8 × Drift / Surge, the greedy miner
  plus the hint-following leg; PASS when every seed's longest upgrade gap in the first 15 game-minutes ≤ `PACE_GAP_MAX_S`
  (180 s, `config-2.js`) and the first ◆-only rows still take ≥ 45 s (the opening must not become instant).
- A miss means a reward got slower or a cost moved: fix the pacing, never the bound (the tutorialrun rule).
- Checks: the gate PASSes on S-113a's code; with `REFRACT_RATE` set to 1000 in a scratch copy it FAILs (proved once).

## Cut (this pass)
- "A new ring or biome" (parked since M35): more world to learn serves none of the five words as well as a steadier
  reward does; cut, not parked (D-469). The daily world stays parked (D-450).
