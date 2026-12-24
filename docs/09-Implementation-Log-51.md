# 09 — Implementation Log, part 51

Continues `09-Implementation-Log-50.md` (part 50 at 7.7 KB after session 400). Newest at the end.

## Session 401 — Build: S-117a light roads (v1.35.342, D-479)
- New `road.js`, `road.cjs`; `craft.js` picks a Beacon up; `BEACON_STOCK` 3 → 5. No save change. `main.js` 592 → 593.
- Measured: 266 against 190 px/s at the start build (× 1.40), the same in Surge; 557 px/s at top Thrusters, never into the wall
  at a road's end, at 60 fps and at the slowest frame. 20 Beacons in a web of 61 links: 0.04 ms a frame, a rebuild 0.1 ms.
- Tow at top Thrusters: the plain × 1.4 would lag about 1.9 cells, past the 1.5 the line has; capped, it stays at 2.76 of 3.
- The Nexus sits on a cell corner, so due east 13 cells out joins the ring and 14 misses by 0.01 of a cell. Left as the rule says.
- `craft.cjs` changed with the behaviour, not weakened: 5 carried; on a phone ✦ no longer hides after the last one, it turns to ✦↑.
- Screenshot viewed: 1280 × 720, three posts and a fourth off the line with rock between (no line). The road reads at once.
- For S-117b: a Ward, Geode or Relay stands ≤ 4 cells from a post, so B there still means the nearest spot's own item.

## Session 402 — Design: the Log and light roads play-tested, the next specs checked (v1.35.343, D-480…482)
- Log: 12 rules cut to ≤ 90 characters; at 390 px every rule is 2 lines (was 3 for 11 of them), 3 at 320, ≤ 4 at 320 Large. Text only; `log.cjs` now
  fails the old texts at all three sizes. `guide.cjs`'s copies changed with them. Screenshot viewed at 390 × 844.
- Roads: numbers in `07-Build-Specs-62.md`. Seen at 1280 × 800: two posts joined, the third step to the Nexus blocked by a few ore cells, the toast says
  "Lead the light to the Nexus", nothing shows where. Hence S-117d.
- Prototypes (scratch, not kept): Radiance banking on `runBot`; hall siting on 24 seeds × 2 sizes; a road-laying miner, 10 seeds × 4 set-ups × 2
  modes; a chase down a lane.
- Spec faults found: `haulrun` can't be S-116a's gate; S-118a's 25-cell halls don't fit; `told.dim` and the map would leak sleeping works; `relayAt`
  serves two radii in S-117b; `scanLog` doesn't say which kind was met. No bug in what shipped.
- Probe trap: a flight bot stuck on a corner reads as a 60 s trip; it must keep its beam on, as a player does.

## Session 403 — Build: no words where you mine (v1.35.344, D-483)
- `beamlabel.js` → `beamnote.js`, `#beam-label` gone, `settings.told` (not the world save). `beamnote.cjs` fails on v1.35.343 at all three sizes.
- Swept for other text at the beam: canvas words are only NEXUS at the edge arrow. Toasts at 390 px sit 44 px under the core (D-235), brief.
- **B-182** a tap on ✦ right after a slide on its ring did nothing (about 1 in 2 with a fast finger; Chromium takes it as stopping a fling and
  sends no click). The lift now counts. It also made `placemenu.cjs` fail at random on `main`: 0 of 4 runs after.
- Screenshots viewed: 1280 × 800 and 390 × 844, dense and plain rock under the beam: the cell is clear, grey hatch against teal facets.
