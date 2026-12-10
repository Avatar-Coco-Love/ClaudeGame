# 09 — Implementation Log, part 43

Continues `09-Implementation-Log-42.md` (part 42 at 7.9 KB after session 332). Newest last.

## Session 333 — Build: S-104a the tutorial arena + lessons 1–4 (v1.25.274)
- `tutorial.js` (new): `makeTutorial(g)` cuts a fresh 160 Drift world: rock in [6.5, 14), a bedrock band [14, 15.5),
  an 8-cell crystal vein at a seeded bearing (`'tut-vein'`), anomaly sites inside void. `tutorialStep` / `tutorialLine`:
  lessons 1–4 on realized state (moved 3 cells, mined 3, ◆ carried + banked 8, banked 8), "n / 6 · …" in the hint slot;
  then "Done · ≡ → Title to leave" and a "Tutorial complete" toast, once. Numbers `TUT_*` in `config-2.js`.
- Title: `#tutorial-btn` in the Settings / Guide row. `persist()` skips `game.tutorial`; weather / rift updates return
  on it. main.js 580 → 584 lines; no `game.js` / `render.js` lines.
- `tutorial.cjs` (runStandalone, in smoke): 64 seeds (ring closed 8-connected, vein reachable, nothing else inside,
  chamber intact), lesson order on 2 seeds, no weather / rift in an hour; browser: planted save byte-equal after a
  tutorial (deposit, page hide, ≡), Continue loads it; lessons 1–4 walked by touch sticks at 390 × 844 (~10 s);
  320 Large title row on one line. Fails on old code: no `tutorial.js` / `#tutorial-btn`.
- Observed (screenshot 390 × 844): the vein sits just below the chamber in the Nexus light, the line at the bottom.
  Found while building: lesson 3 on cargo alone could soft-lock after an early trip home → carried + banked (D-409).
