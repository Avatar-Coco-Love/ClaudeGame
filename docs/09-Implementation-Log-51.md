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
