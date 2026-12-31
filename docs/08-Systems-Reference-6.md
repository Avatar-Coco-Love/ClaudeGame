# 08 — Systems Reference, part 6

Continues `08-Systems-Reference-5.md` (part 5 at 8.0 KB after Build 390). Same rule: one line per system. Full: new lines
go in `08-Systems-Reference-7.md`.
- **Refract** (S-113a, D-470): `prismwall.js` `refractCost` / `canRefract` → `game.buy(id, { refract })`: a normal Core
  Matrix level short only of ▲ pays `REFRACT_RATE` (12) ◆ per missing ▲, the bank's ▲ first; `main.js` `upgradeRow` adds
  the "or ◆n" button. `WORDS.prisms` names it; the wall line outranks knot / temper / heat / anomaly (B-178). `refract.cjs`;
  the reward gate `tools/pacerun.mjs` (S-113c, D-501 / D-507): the wait for the next upgrade over 48 seeds a mode, and Drift = Surge at 15 and 45 min. Prices: `upgradeCost`, ◆ 8 × 1.6^level, ▲ 2 a level.
- **Haptics** (S-113b, D-472): `haptics.js` `setupHaptics` wraps the Audio cues `break` / `depositDone` / `upgrade` / `hurt`
  / `spireRelit` with `navigator.vibrate` (`HAPTICS`, `config-2.js`; a break at most once per 90 ms); touch input + the
  Settings `vibration` key (default on, not the save). The row hides without touch or vibrate. `haptics.cjs`.
- **Pause menu** (S-114a, D-473): `pausemenu.js`, `#pause`: ≡ (S-132, D-548) or Esc in play with no layer open (`back.top() === 'play'`); one
  `back.js` layer, so Esc / back / Resume closes it, and Settings / Guide open over it. The world holds still. It saves as it
  opens; back in play goes to the title. Tests: `quitToTitle` (`pinworld.cjs`).
- **Menu sound** (S-114a): `menusound.js`: any press, lift or click unlocks audio (B-181); the title plays the Hearth's Drift bed
  (`TITLE_MUSIC`); title and sheet buttons tick (`audio.ui()`), Buy buttons keep their own sound.
- **You on the map** (S-114a): `hud.js` `drawYou`, over every mark. The map view is up to `MAP_MAX_PX` (1200); past
  `MAP_BASE_PX` (560) its marks scale with it; landscape keeps `MAP_SIDE_PX` each side for the legend. Keys: M map, N mute;
  `keys.js` `mapOnM` swaps an old saved pair once (`settings.keysV` 2, not the world save).
- **Place ring** (S-114b, D-476): `placemenu.js`, `#place-menu`: B / ✦ held `PLACE_HOLD_S` with 2+ choices; one `back.js`
  layer, the world held; its pick is `intent.place = kind` → `tryPlace(game, kind)` (never a pick-up). With one kind B acts on
  the way down, else a tap acts on the way up. `settings.placeTaught` ends its hint. Words: `placeui.js` (`placeToast`, `liftHint`).
- **Geode at work** (S-114b): `geode.js` `geodeWork` (grow / full / stuck, the next cell) feeds the dial, thread and hint.
- **Beam note** (D-483, was S-114b's label): `beamnote.js`: `BEAM_NOTE` per cell type (a new `T` needs a row; null = none), said once
  ever (`settings.told`) for `BEAM_NOTE_S` in `#hint`. Dense crack = `terrain.js` `hatchPart`. `beamnote.cjs`: no words near the beam.
- **Toasts** (`toast.js`, D-484): bottom centre over ⊕ (`style.css` `#toast`); body classes `boss-low` / `boss-left` (`bossbar.js`) move them off a boss's bar.
- **The Log** (S-115a, D-478): `log.js` `LOG` (19 rows: glyph, ring, words in `finds.js`; in play: part 7, `met`, `count` or `on` event), `scanLog`, `LogBook`
  (key `lumencore.log.v1`: `{ met, done }`; `tick` per played frame, scans each `LOG_SCAN_S`; `look` in `persist`; `fill` once from an
  old save). Sheet `logui.js`, any `[data-open="log"]` button. The Guide rows named in part 5 (Knot … Antipode) are Log rows
  now. A new site kind needs a `LOG` row and its texts in `finds.js` (S-123). `log.cjs`.
- **The first meeting** (S-115b, D-497; since S-123 a card, part 7): `scanLog` returns `{ met, done, changed }` (ids new now); `LogBook.look` hands them to `hail.js` `Hail.hear` (never a fill's). `Hail.step`
  (after the frame's own toasts): first-done toasts at once; a met kind waits in `todo` until not `held` and a live one is in the light (`inLight`; a Bolide where it lies now, B-188). `drawHail`: the ring. `hail.cjs`.
- **Reach rings** (D-493): `relayRingA`, `sinkRingA`, `wardRingA` give the alpha or 0. `power.cjs`.
- **Light roads** (S-117a, D-479): `road.js` `roadGraph(game)` → `{ links, powered }`, derived from `game.beacons` + cells, rebuilt only when
  the Beacons differ or a watched cell changes (`game.road.watch`, world listeners: a cell change without a listener call is
  missed). `roadSpeed` in `game.update` (`ROAD_*`, `config-2.js`), `drawRoads`, `drawRoadMarks` (both maps, no legend row).
  `craft.js` `beaconAt` / `pickUpBeacon`; `BEACON_STOCK` 5. `powered` holds the lit Beacons' cells (S-117b reads it). `road.cjs`.
- **Road preview** (S-117d, D-485): `roadPreview(game)` → `[{ x0, y0, x1, y1, open, blocks }]`, kept in `game.road.pv` and worked out anew only on a
  new core cell, carried state, road build, or a change to a cell on it. `drawRoadPreview` draws it over the darkness, explored cells only.
- **Home ore** (S-116a, D-486): `home.js` `yieldOne(game, x, y, kind)`: every item an ore cell yields goes through it; inside `nexusLight()` with
  Radiance ≥ 1 it goes to the bank at once (the streak is only a picture), else `spawnPickup`. Loose ore in that light banks too, one a `DEPOSIT_TICK_S` (`bankLoose`, D-540). `drawHomeRing` draws the reach. `homelight.cjs`, gate `homerun`.
- **Old works** (S-118a1, D-487, D-489): `work.js`: `workSites` (last step of `siteChain`), `makeWorks` opens the halls, `workNodes(game)` = the road nodes they add
  (machine, posts, once awake the missing ones). `road.js`: `R.nodes` = Beacons + those; `l.bc` = a Beacon at an end, `l.ends` its nodes; `build` lists what is joined in
  `R.wake`, `roadJoined` (once a frame) wakes it. `workCell` refuses placing. `works.cjs`; a test about Beacons alone calls `clearWorks(g)`. S-118a2 (D-491): an awake machine
  is a source beside the ring in `build` (`powered`); a lit link's (x1, y1) is the end nearer its source. Pay gate `workrun`. Save: `works`, `workSkip` (47).
- **Road power** (S-117b, D-488, D-492): `power.js` `powerOf(game, s)` = the lit road node (`road.js` `R.lit`) nearest `s` within `POWER_R` cells, or null; read afresh, never saved.
  `geodeRate`, `relayReach`, `wardEvery`, `sinkReach` are what the four files ask. `craft.js`: `bankRelayAt` banks, `relayAt` (2 cells) picks up. `drawTies` draws the lines.
  `power.cjs`; gate `geoderun --powered` (off and on, both gates).
- **The Nexus asks** (S-116b, D-494, D-499): `ask.js` `ASKS` (family → list, done, lost), `askable`, `updateAsk` (last in `game.update`: pays `ASK_PAY` into the bank,
  event `ask`), `game.ask` = `{ fam, i, say }`. `askui.js`: `askNext(g, log, another)` picks when the Nexus tab is drawn, `askRow`, `askHint` / `askTick`, `drawAskMark` on both
  maps. A new kind of site joins by one row in `ASKS`, `DO` and `SEEN`. Save: `ask` (48). `ask.cjs`.
- **The Wanderer** (S-118b, D-495, D-500): `wander.js`: `updateWander` (after `updateRift`; its third argument = a sheet is open), `game.wander` = `{ start, visit, last, lights }`,
  `planPath` over `shutCells` (**a new family of sites must be added there**), `callWanderer` enters now. Events `wander` (gift), `wander-dive`. Never saved. `force` 'off' in every
  bot (`runBot` `wander: 'on'` to have it). `wanderview.js`: body, light, map mark, toasts, `wanderHum` → `music.wander`. `wander.cjs`; pay gate `wanderrun`.
- **Smoke lanes** (D-508): `tests/lanes.cjs` `runLanes`: `job(name, browser => …)` in `smoke.cjs`, two at a time; `ALONE` = files that time real frames, last. A new test file
  needs a `job` line (checked); wait on the game's own clock, not a fixed sleep.
- **Set rock** (S-117c, D-496, D-504, D-509): `weave.js` `setHere` decides, `layWoven` lays `T.SET` or `T.WOVEN`; `game.weave.set` (cell indices, saved as `set`, format 49, `loadSet` last of the
  loaders), `gates` (a woven cell on a lit line: the road read as it was). `setBroken`: the ◆ back. Drawn by `terrain.js` `paintSet`. To `flow.js` it is rock. `setrock.cjs`.
- **The long way home** (S-119a, D-510): `haul.js`: `haulTick` (each frame, from `main.js`), `game.haul` (never saved), `fullLine`, `haulCraftLine`; `HAUL_FAR` 36, `HAUL_TRIPS` 2. `haul.cjs`.
