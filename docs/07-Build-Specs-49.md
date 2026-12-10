# 07 — Build Specs, part 49: M33 the Tutorial, S-104a…d (Design 332, D-406 / D-407)

One PR each (D-063), each usable end to end (D-139), ≤ 1 new module and ≤ 1 new player-facing read each (D-404).
`main.js` (580), `render.js` (588), `config.js` (590), `game.js` (567) near 600: no new lines in `game.js` / `render.js`;
≤ 6 in `main.js` (wiring only); logic in `tutorial.js`, numbers in `config-2.js` (`TUT_*`). Run: a → Audit 334 → b →
c → Design 337 → d = 4 slices + 2 rotation sessions = 6 sessions to M33 ✅ (v1.26), then S-102d (v1.27, D-406).

**Design 332 play-test** (v1.25.272, 390 × 844 touch, a fresh browser): the title shows New World, Settings, Guide and
one controls line; New World starts a 256 Drift world at once. The first hint ("Left thumb: move · Right thumb: aim +
mine") goes at the first mined cell; 6 plain cells in, the next line was "Anomaly — fly into it…", not the shards line
(an anomaly sat near the Nexus): the first minute teaches by luck of the seed. Title at 320 × 568 with a save: 557 /
568 px tall, so no room for a new row: the Tutorial button joins the Settings / Guide row (288 px: three fit).

## The idea (D-407)
A small arena cut from a fresh 160 world (new seed each time): a bedrock ring `TUT_R` = 14 cells round the Nexus, all
inside plain Hearth rock plus the lesson cells, nothing outside reachable. Lessons in a fixed order, one line at a time
in the hint slot ("2 / 6 · …"); each ends on realized state (moved, mined, held, banked), never on a button press.
Never saved: `game.tutorial` set, `persist` skips it as it skips `game.demo`; the stored save stays byte for byte.
Lessons: 1 Move · 2 Mine · 3 Shards · 4 Bank · 5 Upgrade · 6 Surge. Draws: `seededStream(seed, 'tut-vein')`, own salt each.

## S-104a — the arena and lessons 1–4, end to end
- Title: a third button `#tutorial-btn` "Tutorial" in `.title-row` (fits 320 Large, no wrap of the others). It starts
  `new Game({ seed: fresh, mode: 'drift', size: 160 })`, then `makeTutorial(g)` (`tutorial.js`): fills every cell with
  centre distance in [chamber edge, TUT_R) with ROCK, stamps BEDROCK on the ring at TUT_R, clears anomaly sites inside,
  and stamps a shard vein: `TUT_VEIN` = 8 CRYSTAL cells (≥ 8 ◆ at min yield 1) in a 2-wide strip, its near end 1 cell
  past the chamber wall at a seeded bearing (in the Nexus light: seen on the first screen at 320 × 568).
- Weather and rifts never start in a tutorial (a guard where each rolls; no `game.js` lines). No Glitch spawns (Drift).
- `tutorialStep(g)` each frame: 1 Move: core ≥ 3 cells from its start; 2 Mine: `stats.mined` ≥ 3; 3 Shards: cargo ◆ ≥
  8; 4 Bank: banked ◆ ≥ 8. `tutorialLine(g, touch, keys)` heads `hint()` (one line in `main.js`): 1 "1 / 6 · Left thumb:
  move" / "WASD to move"; 2 "Right thumb: aim + mine the rock" / "Aim with mouse · hold click or Space"; 3 "Cyan veins drop
  Shards ◆: carry 8"; 4 "Fly home to the Nexus to bank them". Keys from `keys.K` (rebinds read). After 4 (until b):
  "Done · ≡ → Title to leave" and a toast "Tutorial complete".
- ≡ → title mid-run: the old save's Continue is there and loads unchanged. Page hidden: nothing written.
- Checks (`tutorial.cjs`, runStandalone): node: 64 seeds: the ring closed (no path out), 8 vein cells reachable inside,
  no site cells inside, chamber intact; 2 seeds same lessons in the same order. Browser: a planted save → Tutorial → mine
  → ≡ → title: `localStorage` save equal; lessons 1–4 walked by sticks at 390 × 844 (each line in turn); 320 Large
  title row no overflow. Fails on old code: no `#tutorial-btn`.

## S-104b — lessons 5–6 and the finish card
- 5 Upgrade: "Open the Core Matrix and buy an upgrade" (touch: the button; keys: `E`): ends at `stats.upgrades` ≥ 1 (8 ◆
  banked covers level 0). 6 Surge: "Surge: Glitches hunt. Switch at the Nexus" (the Matrix mode toggle); once in Surge,
  one Glitch spawns at the arena's edge at a seeded bearing (`'tut-glitch'`), the normal first-spawn timer held off;
  "Beam the Glitch" ends at `stats.glitches` ≥ 1. A death respawns at the Nexus (the normal rule) and spawns it again.
- The read: a finish card (the ending card's look, small): "Tutorial complete · Drift or Surge: one world, the same
  rewards. Switch any time at the Nexus." Buttons: New World (the normal confirm if a save exists) and Title.
- Checks: a bot (debug handle) walks 5–6 on 8 seeds; the card at 320 Large fits; New World from it with a save asks first.

## S-104c — the first-run offer (skippable)
- First New World tap with no save and `settings.tutorialAsked` unset: a small card "New here? A 3-minute tutorial
  first?" Tutorial / Skip (Skip starts the world as now; back / Esc = Skip). Either sets `tutorialAsked` (Settings, not
  the save: no `SAVE_FORMAT` change); the title button stays for any later run.
- Checks: shown once on a clean profile, never with a save or after either choice; Skip lands in the chosen mode.

## S-104d — `tutorialrun` gate, M33 ✅ → v1.26
- `tools/tutorialrun.mjs`: a node bot runs lessons 1–6 on 32 seeds: all finish, median ≤ `TUT_GATE_MIN` 4 min, no
  lesson > 90 s; prestarted in `gates.cjs`. Guide row "Tutorial: from the title, any time". `MINOR_NAMES` 1.26 = M33.
- Cut (D-407): a hand-made map, voice or characters, teaching the Scanner / beam modes / crafting / sites (the hint line
  does in play, Q-077), rewards carried into a world, a tutorial save, forcing it on a first run.
