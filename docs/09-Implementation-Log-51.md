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

## Audit 404 — the Log, light roads, beam note, ✦ tap sweep; toasts leave the core (v1.35.345, D-484)
- No subagent tool: sweep in-session (D-232): `beamnote`, `log`, `logui`, `road`, `placemenu`, `placeui`, `craft`, the hatch crack, their tests,
  `bossbar`, `toast`, privacy page. `road.js`, `log.js` (fill, New World / New Cycle / Grow, count bases) and B-182's lift: no bug found.
- **B-183** (fixed): a cell's one note counted as said on its first frame, so opening the map or the pause menu over it lost it for good. Now 1.5 s.
- **B-184** (fixed): on a 568 × 320 phone a toast in a boss fight lay on the boss's health bar (both under the bank card).
- **Toasts measured** (surgebot, 6 seeds × 10 min, start and mid build, both modes): 1.0–1.1 a minute, 3 s each, up 5–8 % of the time the beam
  is on; most often "Deposited", rifts, weather, rings, Anomalies. Gap to the core: portrait 44 px, 1280 × 800 127 px (4 cells above, where
  the beam reaches). Now 232 / 94 (320 × 568) / 239 px. Fails on v1.35.344 at every size. Other persistent text near the core: none.
- `docs.cjs` read only `###` decision headings: 250 of 481 were never checked for a double number (none was). Fixed; it now fails if it reads < 90 %.
- Perf (`tools/perf.cjs`, phone, against v1.35.340): home, base, loot and 20 Beacons the same within run-to-run noise.
- Privacy page: names the one-time hints and the Log among what is kept and deleted.
- Debt (378), slice 5: touch's title and HUD-row loops in one page each, the file 48 → 37 s, same 39 checks.
- D-478…D-483 match the code (`BEACON_COST` is still 5: D-481's 2 ▲ comes with S-117d). Screenshots viewed: 1280 × 800, 390 × 844, 568 × 320 with a boss.
- Workflow review (D-138): both text complaints (label, toasts) sat behind a test comment that excused them ("brief, not counted"): an exemption in
  a check needs a number behind it. Too little: measuring what a player sees over ten minutes, not one frame.

## Session 405 — Build: S-117d a road shows what it needs (v1.35.346, D-485)
- `road.js`: `roadPreview`, `drawRoadPreview`, chain ids in `build`. No save change. `BEACON_COST` 5 → 2, new Craft text.
- `road.cjs` + 8 node checks and a real-screen one on desktop and phone (outline pixels, no words). On the old code: no `roadPreview`, and
  `craft.cjs` fails on the price. `craft.cjs`'s two price checks changed with the price (4 ▲ for two), not weakened.
- Cost: 58 links + 3 preview lines 0.04 ms a frame. Nothing is worked out while the core stands still.
- The cost check first passed with no preview on show (20 laid = none left to place); it now uses 19 and asserts 3 lines are shown.
- Screenshots viewed: 1280 × 800 and 390 × 844, one rock on the line and one beside it: only the first is outlined, readable at a glance.

## Session 406 — Build: S-116a the Nexus's light banks its ore (v1.35.347, D-486)
- New `home.js` (`banksHome`, `yieldOne`, `drawHomeRing`); all four yield rolls and a Wake's lane go through `yieldOne`. No save change.
- `homerun` (12 seeds × 12 min, mid build), level 1 / 3 / 5 ÷ 0: Drift 1.04 / 1.11 / 1.20, Surge 1.04 / 1.09 / 1.19. Start build 1.02 / 1.13 / 1.28 and
  1.04 / 1.14 / 1.26. Close to Design 402's prototype. The gate takes about 40 s once, then the cache.
- `homelight.cjs`: 9 of its checks fail on the old `game.js`. The old streak was drawn from the core, not from where it was made; home ore's
  has `fixed` and leaves the broken cell.
- The Nexus stands on a cell corner, so "13 cells" is the 13th cell out (centre 12.5), level 5 the 25th.
- Screenshots viewed: 1280 × 800 and 390 × 844, the ring reads against rock and dark floor, clear of the dashed deposit ring.
