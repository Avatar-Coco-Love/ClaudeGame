# 07 — Build Specs, part 61: the players' big four, 2 of 2 (Design 397, D-475)

Continues `07-Build-Specs-60.md` (play-test, build order). **M44 light roads:** building for its own sake that also pays.
**M45 old works:** structures that teach it. One PR each; the same rule in both modes; new code in new modules
(`game.js`, `main.js`, `config.js` and `render.js` are near 600 lines), numbers in `config-2.js`.

## S-117a ✅ (D-479) — light roads: Beacons that see each other join (no save change)
- Two Beacons join when they are ≤ `ROAD_LINK` 9 cells apart and the straight line between them crosses only open floor; a Beacon joins
  the Nexus when that line reaches its ring (≤ 9 cells from the ring). Joined = a thin cyan line on the floor and on both maps. So the
  road is what you **carve**: a bend needs a Beacon, a leftover rock breaks the line, and you see at once which.
- **On a road whose chain reaches the Nexus the core flies `ROAD_SPEED` 1.4 × faster** (centre ≤ 1 cell from the line; eased over
  0.3 s). Chains that don't reach the Nexus yet show the line dim and give nothing: "one more Beacon".
- Reach: the ▲ line (32 cells) takes 3 Beacons (15 ▲), a Spire at 64 takes 7 (35 ▲), about 11 → 8 s for a straight run at the start
  build. `BEACON_STOCK` 3 → 5 so one trip can lay the first road. `BEACON_MAX` stays 20,
  and B / ✦ on a Beacon now picks it up (today it can't be moved), so a road can be re-laid.
- Drift: a map you shape and see. Surge: the way home when hunted. Glitches ignore roads as they ignore Beacons (D-002).
- `src/road.js`: `roadGraph(game)` → `{ links, powered }`, rebuilt only when a Beacon is placed or a cell on or beside a link
  changes (never per frame), at most 20 nodes. Derived, so nothing is saved. A woven cell on a link breaks it until it opens.
- The Beacon's Craft text: "A lamp you leave for good. In a clear line, up to 9 cells apart, Beacons join into a road: fly 40 %
  faster on it." Placing one that joins plays the place cue a third higher and toasts once a world "Joined: fly faster along the light".
- Checks (`road.cjs`): 3 Beacons 9 apart from the ring: all powered, realized speed on it ≥ 1.35 × off it; 10 apart: no link; one rock
  cell on the line: no link, broken: linked within a frame; the middle Weave cell unlinks; an unpowered chain gives no speed; old
  save with Beacons in a row wakes up joined; no tunnelling at top Thrusters (≤ 9 px a frame against a wall); perf: 20 Beacons
  add ≤ 0.2 ms a frame (`tools/perf.cjs`).

## S-117b — a road carries power (no save change; + part 62)
- Anything placed ≤ `POWER_R` 4 cells from a powered Beacon runs better, and shows a tie line to it: **Geode** grows × 1.5
  (`GEODE_HOLD` still caps it) · **Relay** banks from 4 cells
  instead of 2 · **Ward** fires every 0.5 s instead of
  0.8 · **Heat Sink** cools 7 cells instead of 5 · **Decoy**: nothing (spent on use).
- One line on each Craft row: "Powered by a road: …". Power never changes a price, a cap or the core's own stats: placed things
  only, so no Matrix, Nexus or Research row is repeated.
- Checks (`power.cjs`): each kind on / off by moving one Beacon; a broken link drops power the same frame and keeps the Geode's
  growth so far. Gates `geoderun`, `biomefoe --wards=2` stay in band; a miss lowers the multiplier.

## S-117c — set rock: walls that stay (closes M44; save step)
- With Weave researched, a cell woven ≤ 4 cells from a powered Beacon is **set**: no timer, a steady lattice, saved, at most
  `SET_MAX` 160 a world, 1 ◆ each as now. Any beam hit opens it and gives the ◆ back. If the road loses power, set rock stays.
- Drift: draw rooms, courts and rings round the home. Surge: lasting chokes on the way in. Never within 12 cells of a Spire
  or a lair (a walled-in Wake must stay impossible), never on a link line, never sealing the Nexus ring + 1 cell.
- Save: `set: [cell indices]`, cleaned on load (open floor only, inside bounds, ≤ 160). `grow.js` shifts it.
- Checks (`setrock.cjs`): laid near / far; reload keeps near, drops far; refund once; refusals toast; hunters path round a set
  wall (`flow.js`) and none stands stuck > 6 s; `surgebot` Wake pass rate unchanged within its band.

## S-118a — old works: a broken road that shows how (save step; **shape and nodes: part 62**)
- **Four a world: 2 Veil, 2 Deep.** A hall: an open lane 25 cells long and 3 wide, across the way out from the Nexus, with old
  posts every 8 cells, one missing, and at its end a round court (9 cells across) with a dead machine: three nested hexagons, still
  and grey, drawn on open floor. Room for it: 28–36 of 48 headings are free of other sites at 30 / 40 / 52 cells (24 seeds).
- The posts already joined glow faintly toward the machine, so the gap reads as a gap. **Set a Beacon in the gap** (or
  anywhere that joins both sides) and the light runs post to post: the machine turns, pays 20 ◆ + 6 ▲ (Veil) or 30 ◆ + 12 ▲ (Deep), and
  stays awake for good. Deep halls miss two posts and have a rockfall across the lane.
- **An awake work is a second source of power:** a road that joins it is powered as if it reached the Nexus. So a far outpost
  (Relay, Geode, Wards) can live out there without a road all the way home.
- One rule in both modes; in Surge the walk there is the danger, as with every site. The Log gets a row (S-115a); the map a
  hexagon once seen (no legend row: the legend is full at 320 px Large, D-367, the Log carries the glyph).
- Sites from their own salt, after the seams, before the Spire stamp (`worldsetup.js`); an old save skips sites it has
  already explored (`workSkip`), as the other families do. Save: `works: [i]` awake, `workSkip`. Posts and machine are not
  cells: nothing there is uncuttable (pillar 3).
- Checks (`works.cjs`): 4 sites on 24 seeds, none touching another family (every other family's sites unchanged, D-369's check);
  a gap Beacon wakes it once; reload, or moving that Beacon: still awake; a road from it is powered; old save: none where
  explored. Gate `tools/workrun.mjs`: pay ÷ the same minutes mined 0.9–1.3, Surge ÷ Drift 0.9–1.1; the gate sets the pay.

## S-118b — the Wanderer: something passes through (closes M45; no save change)
- Every `WANDER_EVERY_S` [420, 180] s of play (own salt; waits for a Rift, weather, Wake or boss to end) a large slow shape, a turning
  neon star 4 cells across, enters 14 cells from the core and crosses in a long curve at 1.5 cells/s for 45 s. Rock opens
  before it: it **leaves a tunnel** 2 cells wide, ready for a road. It never touches or hurts anything.
- **Keep it company:** within 6 cells it brightens; after 20 s in all it sheds a gift on the floor behind it (its ring's ore, the
  worth of ~1 min of mining, as kept pickups, which saves already hold). Beam it and it dives, gift lost.
- Surge: the same rule; staying close while hunters come is the test. Drift: a walk with something beautiful. It carves no ore (ore
  cells stay standing in its wake), no site cell, vault, Spire or bedrock; it steers round them.
- A low bed under the music while within 14 cells (`audio.cjs`: level ceiling, it plays for long). Log row "Wanderer": met / done.
- Checks (`wander.cjs`): 24 seeds: no site cell opened, path ≥ 40 cells; 20 s near pays once; a beam hit ends it; death, page hidden
  and mode switch mid-visit leave no half state; reload: it is gone, its tunnel stays. `eventrun`: worth ÷ mine 0.9–1.2.

## Cut (Design 397)
- More site kinds: 6 kinds already go unnamed; two deep additions (works, Wanderer) instead of a list (pillar 4).
- Fast travel between works or Relays: it would delete the haul and the carving. Roads make the trip shorter, not absent.
- Room bonuses ("a closed room round a Geode grows faster"): a rule nobody can see. S-117b's tie line says the same thing visibly.
- Timed Nexus contracts, and a Drift-only build menu: neither mode gets a tool the other lacks (`01`, pillar 2).
