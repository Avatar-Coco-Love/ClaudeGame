# 07 — Build Specs, part 47: M32 the Triad, the idea and S-103a (Design 325, D-393)

A third boss, the capstone: a **moving** body of three pieces whose shield is the rock round it. S-103b…d and the cut
list: part 48. Order (D-394): S-103a → b → c → d, then S-102d (part 46). One PR each (D-063), each usable end to end
(D-139). `main.js` (578), `render.js` (588), `config.js` (590), `game.js` (567) near 600: new code in `src/triad.js`
(+ `triadview.js` in c), numbers in `config-2.js`, hooks in game / render one line each.

**Design 325 play-test** (v1.24.265): `bossrun.mjs` top build, 8 seeds, the world as played: Crucible Drift med 0.67 min,
Surge 0.69 (ratio 1.055, 0 deaths, 77 flare burns); Gyre 0.69 / 0.66 (0.954, 0 deaths). Mid build Crucible 1.13 / 1.56
min, Surge deaths med 1 (ratio 1.39: advice only, Q-034). Browser shot (`BOSS_SHOT`): the 9 × 9 lair reads as a small
lit room in dark rock. Seen: both bosses stand still; once you know the rule the fight is a stand-and-beam of ~40 s.
The Triad's fight is ≈ 1.5–2× that (60–85 s at the top build), and its hard part is where you fight, not how long.

## The idea (one body, three rules)
- **Pieces.** A **Heart** (hexagon, one cell) and three **Nodes** (small triangles) in a triangle round it, radius
  TRIAD_R 2.5 cells, turning TRIAD_SPIN 0.35 rad / s (the triangle repeats every ~6 s). **Tethers**: light lines
  Node ↔ Node (three). Nodes and tethers are light: they pass over rock. The Heart is not: it steps one cell per
  TRIAD_STEP_S 0.9 s through **open cells only** (never carves), so it goes only where you, a Burrower or a vent opened.
- **Rule 1 Shield.** A Node takes beam damage only while it is **unlinked**: no tether joins it to another live Node.
  A tether is **severed** while any solid cell (rock, dense, ore, woven) lies on the line between its two Nodes (a DDA
  walk of the cells under the segment). Open cavern = untouchable; in a tunnel the turning triangle clips the walls and
  opens Nodes. The beam still needs a clear line (a Node over rock is reached only where the ray is open, `beamFoes`).
  Weave lays a pillar that cuts a tether: a real tool here, both modes.
- **Rule 2 Re-knit.** A broken Node re-forms after TRIAD_KNIT_S 4 s (full hp) while the other two are still linked.
- **Rule 3 Exposed Heart.** All three Nodes down: the Heart takes damage (hp TRIAD_HEART_HP 90), steps at × 0.6 time
  (faster), and the Nodes come back one at a time every TRIAD_KNIT_LONG_S 7 s. A lone Node has no tether, so it is open:
  cut it to keep the Heart bare; let two come back and they link (shielded unless rock cuts them). Node hp TRIAD_NODE_HP 12.
- **Two forms (D-158), same reward:** Drift: the Heart steps **away** from the core (flow field uphill), so you herd it
  into a dead end where the rock opens its Nodes; a tether crossing the core shoves it (HURT_KNOCKBACK) and adds
  TRIAD_HEAT 0.15, never damage. Surge (S-103b): it steps **toward** the core; tethers hurt; open Nodes fire embers.
  Terrain is the strategy in both: lure it into rock, or leave pillars in your cavern.

## Where and when (capstone)
- 256 worlds only. The Triad rests under the **Crucible's lair** (ring 4) and rises once **both** bosses are down
  (`bosses.list` all `down`): at the lair centre, when the core is within BOSS_WAKE_R 10 cells (any mode), after a
  TRIAD_RISE_S 2 s tell (the floor hexagon pulses). Downing the second boss toasts "Something stirs under the Crucible".
- Leash: the Heart never steps more than TRIAD_LEASH 24 cells (Chebyshev) from the lair centre, nor out of ring 4.
  Flow field (`coreField`, flow.js) drives it; off the field (core > FLOW_FIELD 32 cells away) it holds still. A core
  away > 2 × BOSS_WAKE_R for TRIAD_RESET_S 20 s heals it whole (Nodes back, Heart full) and it walks home to the lair.
- Fight state is never saved (D-158): a reload puts a whole Triad back at the lair centre. Weather and rifts don't
  start while it is awake (the bosses' rule).

## S-103a — Drift form end to end (both modes fight this form until S-103b)
- `src/triad.js`: `makeTriad(game)` (from saved flags + both bosses down), `updateTriad(game, dt)` (rise, step, spin,
  link test once a frame: 3 segments × ≤ 6 cells, knit timers, shove + heat), `triadHit(game, piece, dmg)`. Nodes and
  the exposed Heart join `beamFoes` (spitter.js) as the surfaced Burrower does (`{ x, y, r, hp, triad: piece }`), so
  Focus / Wide / Pulse / Arc and the Echo's Defend hit them through one path; a linked Node or a shielded Heart takes 0.
- Down: the Heart at 0 hp bursts TRIAD_LOOT (shard 120, prism 40, calx 24) once, toast "The Triad is broken";
  `game.triadDown = true`.
- Save: `triad` (0 / 1). SAVE_FORMAT 43; upgrade step `s => ({ ...s, triad: 0 })`; smoke: a format-42 save loads with
  `triad: 0` (compared with SAVE_FORMAT, never a number, D-075); a downed Triad stays down after a reload.
- Basic draw (render hook, one line): Heart hexagon (TRIAD_RGB 230, 200, 255 pale violet: check `colours.cjs`), Nodes
  as triangles, tethers as lines (linked full, severed dashed 0.3 alpha: c refines the look).
- Checks (`tests/triad.cjs`, smoke): not on 160 worlds nor while a boss stands; rises within BOSS_WAKE_R after the tell;
  the Heart never enters a solid cell over 600 steps on 8 seeds, never leaves the leash or ring; a tether with one rock
  cell on its line is severed, an all-open one linked; a linked Node takes 0, an unlinked one dies at 12; re-knit at 4 s
  only while the other two link; all three down → the Heart takes damage, steps faster, Nodes return one per 7 s;
  Drift tether: shove + heat, 0 damage; loot once; save upgrade + down flag; a mode switch keeps the fight; page
  hidden mid-fight resumes. **Probe** (logged, not gated): a scratch bot downs it in Drift on 8 seeds; record the time.
- **Built** (Build 326, D-395): as above; the Heart is bare only while no Node stands. Probe: tunnel median 74 s, lair 33 s.
