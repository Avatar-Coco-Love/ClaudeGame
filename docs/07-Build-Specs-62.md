# 07 — Build Specs, part 62: roads that explain themselves, and the big four checked (Design 402)

Continues `07-Build-Specs-60.md` / `-61.md`; where they differ, this part wins (D-481, D-482). One PR each.
**Build order, S-118a and S-117b as they get built: part 63** (Design 407); where they differ, that part wins.

**Design 402 play-test** (v1.35.342; scratch probes on real terrain, screenshots at 390 × 844 and 1280 × 800):
- **Roads fail silently.** In a tunnel dug dead straight, 16 seeds, Beacons 8 apart: only **39 %** of links join when laid at the start
  build (53 % at level 3). In the way: 2 cells (median), up to 11, often a corner the line only grazes. Nothing says which.
- **Committed, the road works:** round trip to 32 cells 10.6 → 7.9 s, to 48 cells 18.0 → 13.1 s (start build), the same in Surge, where
  three Glitches on your heels are left 19 cells behind instead of 11 (40 cells out).
- **It doesn't pay by itself.** 48 cells = 6 Beacons = 30 ▲ = 90 ◆-worth; it saves about 2.7 worth a round trip: 33 trips. A plain
  miner is on its road 3–9 % of the time: haul × 1.00–1.08 (medians), hits taken no fewer.

## S-117d — a road says what it needs ✅ (D-485; no save change)
- **Preview:** while the core carries a Beacon and Place would lay one (`placeKindOf`, no pick-up at hand), a dotted line runs from its
  cell to every Beacon and to the ring within `ROAD_LINK`: bright where it would join, dim where rock is in the way. No line at all =
  too far. At most the 3 nearest; hidden inside the Nexus ring.
- **What blocks it:** every solid cell on such a line gets a thin outline in the road's colour, only if explored (else the line stops at the
  dark). It stays after laying: with the core ≤ 4 cells from a laid Beacon that is dark, or has no link toward the Nexus side, its nearest
  unjoined Beacon or ring within `ROAD_LINK` is shown the same way, also with no Beacon carried. Mined, the outline goes and the line joins.
- `road.js`: `roadPreview(game)` → `[{ x0, y0, x1, y1, open, blocks: [cells] }]` from `lineCells`; recomputed only when the core's cell, the
  carried state or `R.builds` changes (add the shown cells to `R.watch`). A refused spot (`placeRefusal`) shows no preview.
- **`BEACON_COST` 5 → 2 ▲:** six posts = 12 ▲, about 13 trips. `ROAD_SPEED` stays 1.4. `boss.js` refunds by the constant.
- Craft text (today it never says the chain must reach the Nexus): "A lamp you leave for good. Beacons up to 9 cells apart in a clear
  line join; joined to the Nexus, the road is 40 % faster."
- Checks (`road.cjs`): one rock on the line 6 cells off: preview dim, that one cell outlined, B lays it unjoined, still outlined; mined:
  joined and gone; 10 cells off: nothing; an unexplored block is never outlined; no rebuild while standing still; 2 ▲ spent;
  ≤ 0.1 ms a frame with 20 Beacons. Screenshot on a phone. Fails on the old code.

## S-116a ✅ (D-486) — refinements (measured with a prototype: `spawnPickup` banks inside the light)
- **Bank at birth; the flight is only a streak** (`type: 'streak'`, as `updateDeposit`). So nothing is in the air to save, lose or
  double: drop the spec's `home` pickup and its "hidden mid-flight" case; the reload check stays.
- Where: `onCellBroken` spawns a cell's yield in four places (`dropYield`, Seep, Aurora, Rift's second roll). Route all four through one
  `yieldOne(game, x, y, kind)` in a new `home.js`; `spawnPickup` itself stays (kills, caches, Knots, Seams, scatter still drop).
  Count `stats[kind]` as `updatePickups` does. `cargo`, `endBuffs`, `armGeodes`, `refillDecoys` untouched. Play `audio.pickup(kind)`.
- **Measured (12 seeds, 12 min, `mine`):** worth/min at Radiance 1 / 3 / 5 ÷ level 0 = Drift 1.04 / 1.13 / 1.21, Surge 1.05 / 1.15 / 1.27 (mid
  build); start build 1.03 / 1.11 / 1.30 and 1.06 / 1.18 / 1.34. With Anomalies on (a buff outlives home banking): 1.16 and 1.21.
- **Gate:** `haulrun` times one trip and can't see ◆ a minute. New `tools/homerun.mjs` on `runBot` (`mine`, **mid** build, 12 seeds,
  level 5 vs 0): each mode ≤ 1.3, Surge's ratio ÷ Drift's 0.9–1.1. The start build is a printed line only: level 5 costs 113 ▲.
- `NEXUS_UPGRADES` radiance `desc` and the comment above it (D-009) change with it.

## S-118a — refinements (sited on 24 seeds × both world sizes, after every other family)
- **The spec's hall doesn't fit:** 25-cell lanes, 4 cells clear of other sites: all four stood in 13–16 of 24 worlds (8 clear: 0–1). So: the lane on any of the
  4 axis directions, **Veil lane 18 long, Deep 26**, 3 wide, + the court (radius 4), 1 cell margin; clear of site centres by 4, seam and gel cells
  by 4, Spires by `SPIRE_HALF` + 14; lane middle 28–44 (Veil) / 52–74 (Deep) out; 400 tries of 4 fixed draws, salt `'work:' + k`:
  **23 of 24 worlds hold all four**, the last one three. ≤ 25 ms a world. The footprint is opened, ore in it too (median 5 cells).
- **Posts from the machine:** Veil at 6 and 18 (the gap 12: one Beacon, ± 3 cells of slack); Deep at 6 and 25 (the gap 19: two), the rockfall
  3 deep in the gap.
- **`roadGraph` takes nodes, not only Beacons:** `game.beacons` + each work's posts + its machine; sources = the ring + awake machines. A sleeping
  work's own links must not (1) set `told.dim` in the first build (the player's first dim join would go unsaid), (2) appear on a
  map before the work is seen (`drawRoadMarks`), (3) be lifted by B (posts are not Beacons), (4) count toward `BEACON_MAX`.
- Save format 47 (`works`, `workSkip`). The Log becomes 18 rows: `log.cjs` and `logCounts().of` say so.

## S-117b — refinements (now right after S-118a: power, not speed, is what makes a road worth its ▲)
- `relayAt` (`craft.js`) is both the bank zone and B's pick-up zone. Split it: banking 4 cells when powered, **pick-up stays 2**.
- Gate: a Geode in the Nexus's light, powered, needs no trips (S-116a): `geoderun` also at Radiance 5; three such ≤ 13.5 worth/min.

## S-115b — refinements
- **Texts** (`hail` in `LOG`, each ≤ 48 characters): ▣ Vault: cut in and break the white cache · ∴ Chord: break all its cells within 4 s ·
  ∘ Seep: open it, light floods your tunnels · ⬡ Bolide: carve a wide way, touch it, tow it · ✸ Knot: don't cut it, carve round it ·
  ⌐ Seam: cut it from a bright end, cell by cell · ◍ Gel slows you; touch its beads for ▲ · ⊠ Temper: it cuts once your beam runs hot ·
  ⊡ Locked vault: its rule is in the Log · ✺ The Gyre: cut its bright plate · ⬣ The Crucible: cut its lit plate · an Old work: set a Beacon in the gap.
- **No hail** where a toast speaks already: Anomaly, Rift, Weather, Spire, Triad, Antipode.
- `scanLog` returns true / false today: it must return the ids newly met. The one fill from an old save hails nothing.
- **Held back too long?** When the hold ends, it is said only if that site is still in the core's light; else at the next meeting of that kind
  this session (an in-memory set; the Log already says met).
