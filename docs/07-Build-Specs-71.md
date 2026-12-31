# 07 — Build Specs, part 71: Arc, dim ore and the Scanner (Design 442)

Continues `07-Build-Specs-70.md`. Step 6 of `04-Roadmap-14.md`, one PR each: **S-126** Arc, **S-127** dim ore (here); **S-128** Thieves, **S-129** Defend the Nexus, **S-130** goals (part 72).
*Measured* = run in Design 442 on a scratch copy of v1.40.382. ◆-worth: `ORE_WORTH`. "Focus" = a new player's beam.

| Build | Waits on the owner? |
|---|---|
| S-126 ✅ | Its base and its Jumps row: no (D-526). Its Power row: no (D-538) |
| S-127 ✅ | no (D-526) |
| S-128 | no: Thieves only, off until switched on (D-526). Next: Long night (D-538), unspecced |
| S-129 | no: only the prize can be lost (D-538) |
| S-130 | no: looks for the core (D-538) |

Order: S-126 (Build 445), S-127 (446), S-128 (448), S-129 (450), S-130 after it. An open question skips its build, never the ones behind it.

## S-126 — Arc is worth its 35 ● (F-21) ✅ built (445, D-542)
**What is wrong,** *measured*: a miner in the Deep, 24 seeds × 10 min, ◆-worth a minute, by build:

| Beam | start | mid | max |
|---|---|---|---|
| Focus | 48.4 | 81.6 | 86.9 |
| Wide (25 ●) | 48.0 | 87.6 | 101.1 |
| **Arc today** (ray × 0.8, 2 jumps, 2 cells, half) | 56.9 | 85.8 | 94.2 |
| no rock penalty | 60.1 | 86.0 | 93.4 |
| + Jumps 1 (3 jumps, 3 cells) | 62.1 | 88.9 | 99.1 |
| + Jumps 2 (4 jumps, 3 cells) | 63.1 | 90.6 | 102.6 |
| Power 2 alone (a jump ¾ of the beam) | 60.1 | 87.7 | 96.8 |
| **+ Jumps 2 and Power 2** | **66.0** | **102.0** | **116.2** |
| (too much: 6 jumps, 4 cells, ¾) | 71.2 | 118.3 | 137.0 |

- So Arc *is* 18 % faster on a new core, and 5 to 8 % on a grown one: the player is right, that can't be seen. The rock penalty is nearly nothing in play: taking it away is fair, not enough.
- **And it is not shown:** cracks are drawn only where a ray ends (`drawCracks`, `b.rays`), so a jumped cell looks whole until it bursts. That is "still only mines 1 at a time".

**Build it:**
- **Base:** `BEAM_MODES.arc.dmg` 0.8 → 1. Jumps stay 2, 2 cells, half the beam. The price stays 35 ●.
- **Seen:** a jumped cell shows its crack as the ray's cell does (`b.arcs` carries the cell and its `frac`), and the jump's line widens with Beam Power: 1 px at level 0 to 2.5 at the top, glow 3.5 to 6.
- **Arc Jumps,** a row in the Research tab under Arc once it is bought, two levels, 20 and 35 ● (as the Echo's): "Jumps to more ore at once, from further away": 2 → 3 → 4 jumps, 2 → 3 → 3 cells.
- **Arc Power,** same prices: "Each jump hits harder": ½ → ⅝ → ¾ of your beam. The owner said yes (D-538): both rows ship.
- A jump is a share of the beam in every option, so each Beam Power upgrade lifts it already. The row's text says it: "½ of your Beam Power → ⅝".
- `arclevels.js` as `echolevels.js` (`arcStat(game, key)` the only reader); saved `arcLevels`, `SAVE_FORMAT` 51, an old save 0 / 0. A creature is jumped to by the same numbers.

**Checks:** `arc.cjs`: its × 0.8 and its 1.3–1.5 × cluster band move to the new base (state both, old and new); each level's jumps, reach and share; a jumped cell has a crack (fails on the old code); a save round trip and an old save. `tools/arcrun.mjs` (the table's probe), 24 seeds, mid build: full Arc 1.15–1.35 × Focus, base ≥ 1.00 ×.
`tracer.cjs` and `ward.cjs` run with Focus: unchanged. The `--feint` rows with Arc are a report. Guide and Log lines on Arc; `08`.
**Rejected:** 6 jumps (1.45 × at mid: no other beam would be used); a cheaper Arc (the owner's no, D-526); jumps on rock (it would be Wide).

## S-127 — ore deep in rock is dim, and the Scanner shows it (F-22) ✅ built (446, D-543)
**What is wrong,** *measured* (16 seeds, a look every 2 s): 23 ore cells stand in the core's light at any time, every one drawn in full. **35 % lie more than 2 cells inside the rock.** The Scanner adds only the ring from 8 to 12 cells, for 6 s of every 20.

**The rule.** How bright an ore cell is depends on how much rock is between it and open floor (Chebyshev, any open cell within that many cells):

| Rock between | gem | glow | cell colour |
|---|---|---|---|
| none (it touches the floor) | as now | as now | as now |
| 1 cell | × 0.7 | none | as now |
| 2 or more | × 0.35 | none | plain rock |

- It is dim, never gone (the owner's pick). *Viewed* at 390 × 844 on a 60-cell field: the first row reads as ore, the rest as something in the rock.
- **Only the five ores.** Vault caches, Chords, Temper, Knots, Seams, Gel, Spires and Anomalies stay as they are: each is a find with a card of its own.
- One rule in both modes, for every light. Digging toward ore lights it up.
- **The map must follow, or it gives it away:** `paintMiniCell` draws every explored ore cell in full colour. An ore cell 2 or more deep mixes 35 % of its colour into its ring's rock there; a break repaints the map cells within 2 of it. No save change.
- It costs no pace: a miner that can't aim at ore 2 cells deep earns 44.4 against 45.3 ◆-worth a minute at the start, 59.0 against 56.8 on a mid build (noise).

**The Scanner:** `SCAN_SHOW_S` 6 → 15 of its 20 s, so a player who owns it can read a field, plan a tunnel and dig it. Reach stays 12 cells, price 10 ●. Its marks already draw over the dark, so nothing repaints. Text: "Press to light up all ore near you, also deep in the rock".

**Code:** `terrain.js` `oreDepth(w, x, y)` → 0, 1, 2; `paintChunk` picks gem and fill by it (`world.look` with ROCK for 2, so the facets follow). `markDirty` also marks a neighbour chunk when the cell is within 2 cells of its edge: 1.50 repaints a broken cell, 1.22 now; a paint costs 5 % more (0.50 ms against 0.48, *measured* unthrottled).
Constants in `config-2.js`: `ORE_DIM` [1, 0.7, 0.35]. A Rift's ore is retyped in place and must be found: it stays full bright (its cells are listed in `rift.open`).

**Checks:** the three depths in node on a planted field; breaking the cell between lights the next (also across a chunk edge: fails without the wider rim), on the map too; a Rift's and a cache's stay bright; `colours.cjs` reads ore at depth 0, plus a floor of 1.3 : 1 for the dimmest gem on each ring's rock; the scan's 15 s; `perf.cjs` phone frame ≤ 1.05 × before. The find card's and store pictures: `finds.cjs --check`.
**Rejected:** hidden ore (the owner's no); dim by distance from the core (walking past would flicker); marks kept until mined (one ping a field and the Scanner is done).
