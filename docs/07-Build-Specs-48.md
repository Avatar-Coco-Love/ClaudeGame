# 07 — Build Specs, part 48: M32 the Triad, S-103b…d and the cut list (Design 325, D-393; c split, D-396)

Part 47 holds the idea, the three rules, where it rises and S-103a. Same file rules (new code in `triad.js` /
`triadview.js`, numbers in `config-2.js`). Numbers here are starts; S-103d tunes them against the gate.

## S-103b — Surge form: it chases, tethers hurt, open Nodes fire
- Surge: the Heart steps **downhill** (toward the core) at TRIAD_STEP_S × 0.85; stops one cell short of the core's cell
  (no overlap). A **linked** tether crossing the core (segment within the core's radius + 4 px) hits TRIAD_TETHER_DMG 10
  + knockback, once per TRIAD_TETHER_CD_S 1.5 s; the tether flashes for the last 0.4 s before it can hit again (tell).
  A severed tether never hurts (it is dashed: it cannot touch you).
- An **unlinked** live Node in Surge fires an ember (the Crucible's: a Spitter bolt, BOLT_DMG, beam-poppable) every
  TRIAD_EMBER_S 3 s at a core in line of sight ≤ BOSS_EMBER_R 10 cells, staggered 1 s between Nodes. Opening Nodes
  is the risk: they shoot back until cut.
- Drift keeps S-103a (flees, shove + heat). Same loot, same rules 1–3, same flag. A mode switch mid-fight flips the
  Heart's direction and the tethers' touch on the next step; nothing else resets.
- `bossrun.mjs` `cause()`: `triad.js` stack = boss (tether), an ember from a Node = boss.
- Checks (`triad.cjs`): Surge steps toward the core and stops a cell short; a linked tether over the core hits 10 once
  per 1.5 s, a severed one never; an unlinked Node fires at 3 s in sight, none with rock between; Drift unchanged.
- **Built** (Build 327, D-398): as above; a Node over rock has no line (no ember); a hit in the hurt grace waits.

## S-103c1 — Boss read for all three bosses: banner, health, music, "not rock" body (owner feedback, D-396)
- Why: a player fighting the Crucible in the Kiln, while hit by Glitches, took its 9 plates for terrain. Every boss
  (Gyre, Crucible, Triad) must read as a boss at a glance, in both modes.
- Banner: while a boss is engaged (Surge: awake; Drift: the core within BOSS_WAKE_R of a live boss's centre / the
  risen Triad), the boss's name at the top centre of the screen with a thin health bar under it (Crucible / Gyre:
  plates left + core hp as one bar; Triad: Nodes standing + Heart hp). Hidden when no boss is engaged, under the open
  Matrix / ending, and the HUD zones (`hudzone.cjs`) keep it clear of ♪ ≡, the map and the cargo bar at 390 × 844.
- Music: a boss layer while engaged (music.js: a low pulse in the ring's key, faded in ≤ 1 s, out ≤ 2 s after);
  rendered offline (`audio.cjs`), level under the boss sting, the Mute / Music settings apply.
- Body: each live boss gets an outline and glow that no terrain cell has: a slow bright edge round the Crucible's /
  Gyre's 3 × 3 body in the boss colour (BOSS_RGB) drawn over the darkness, and the Triad's pieces stay over the
  darkness (S-103a). One screenshot per boss at 390 × 844, viewed; `colours.cjs` pairs each outline vs its ring's rock.
- Checks: banner shown / hidden per state (each boss, both modes), health bar falls with a plate / Node / Heart hit,
  music layer on / off + its ceiling, the down toast hides the banner.

## S-103c2 — The Triad's own reads: linked against severed, sounds, map, Guide, ending
- Look (`triadview.js`): a linked tether is a solid bright line with a slow travelling glint; severed, it breaks into
  two short stubs at the rock (the cell where the line first hits solid) and the stub tips spark. A linked Node is
  filled with a pale ring (shielded); an open Node is hollow and flickers. Exposed Heart: the hexagon's edge breaks
  into 6 open strokes + a pulse; the knit timer as a thin arc round each fallen Node's spot. One screenshot viewed per
  state (linked in open floor, two severed in a tunnel, Heart bare) at 390×844 and 1280×800.
- Sounds (D-037, audio.cjs habits): a tether snap (short noise burst, ≤ 0.15 s), a re-knit (rising two-note sine), a
  Heart-bare tone (low sine while exposed: a **continuous** sound, so held to the Burrower rumble's sustained ceiling,
  low only, gone within 1 s of the Heart re-shielding), the rise tell, the break. Rendered offline, numbers in `09`; no sound louder than the boss sting.
- Map: a seen Triad a small violet hexagon at the Heart (minimap + map), unlike the chord's three dots; once down, gone.
  Legend row "Triad" (fit: ≤ 6 legend lines at 320 Large, D-367; if it would be 7, the row shows only while it lives).
- Guide row (Bosses card): "The Triad — rises under the Crucible once both bosses are down. Its Nodes are shielded
  while linked; rock between two Nodes cuts their link. Break all three to bare the Heart." Text fits 320 Large.
- Ending: "Bosses n / 3" on a 256 world (n counts the Triad's flag); a 160 world keeps no row. Version history names
  the minor (D-394).
- **Built** (Build 329, D-401): `triadview.js`; stubs 0.6–1.2 cells (a Node sits in rock in a tunnel); mark = hexagon + 3 dots.

## S-103d — `bossrun --boss=triad` gate + tuning; M32 ✅
- `bossrun.mjs --boss=triad`: Gyre + Crucible flagged down, start 12 cells from the Crucible lair centre (cleared pad
  toward the Nexus), top build, 2 Wards + Heat Sink as the Crucible's run. Bot route `triad` (`surgebot.mjs`): Drift
  herds (steps toward the Heart so it flees into the nearest dead end; beams open Nodes, then the Heart); Surge backs
  into its own lane (the Heart follows into the tunnel) and beams open Nodes, popping embers in its line.
- Gate (8 seeds, the world as played, in smoke beside the others): every run down; Surge / Drift time 0.8–1.25;
  Surge deaths median ≤ 1; **time to down median 1.5–2× the Crucible's** in the same run (≈ 1.0–1.4 min).
  Tune order on a miss: TRIAD_HEART_HP, TRIAD_KNIT_LONG_S, TRIAD_SPIN, TRIAD_R; then the Surge hurt (TRIAD_TETHER_DMG,
  TRIAD_EMBER_S). Reported, not gated: share of time each Node is linked, Heart steps, mid-build times (advice, Q-034).
- M32 ✅ (D-394: the next minor, v1.25). `04` moves the milestone to ✅, `08-…-5` gets the system's line.
- **Built** (Build 331, D-405): route in `tools/triadbot.mjs` (Drift herds and cuts toward open Nodes; Surge digs a
  straight 1-cell lane the Heart follows, crosses the lair after 8 s without a hit); TRIAD_HEART_HP 210, TRIAD_SPIN
  0.25. Gate in `triad.cjs`: Drift 1.17 / Surge 1.07 min (1.75 / 1.55× the Crucible), ratio 0.841, deaths 0.

## Cut (D-393)
- The Heart carving its own way (then rock never shields; the strategy is gone); more or fewer Nodes than three;
  Nodes that collide with rock; a Triad in 160 worlds or every ring; a reward that unlocks anything (progression
  layers stay single); a saved fight state; phases with new attacks; a flying / ranged Heart; a second roaming boss.
