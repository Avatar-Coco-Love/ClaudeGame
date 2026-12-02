# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.19.190 — 2026-12-02
- Planning only, no change in play. Coming next: a world from before the big map update will be able to grow in place
  from the title screen, opening its edge onto the Shoal and Kiln while keeping your bank, upgrades, Research, map and
  Spires. Nobody has to start over to see the new rings.

## v1.19.189 — 2026-12-02
- M24, the Seep, is complete. Ore beside a spring's flood now yields +2 of its kind (was +1), so a tunnel cut from a
  woken spring toward ore is worth the detour. The Guide's Seep card says +2.

## v1.18.188 — 2026-12-02
- Design pass: no change in play. Seeps were play-tested (a straight tunnel toward ore steeps about twice what a
  room does). Next after M24: M25 the Bolide, a heavy crystal you free from the rock and tow home along a road you
  carve wide enough for it.

## v1.18.187 — 2026-12-02
- Seeps now show: a sealed spring is a dim dot in the rock; a woken one's flood is a soft pale-green fill, its leading
  cell brighter, and steeped ore gets a thin inner outline. The map marks a seen spring and the flood you have explored
  ("Seep" in the legend), the Guide explains them, and a flood drips softly nearby, settling once it is full.

## v1.18.186 — 2026-12-02
- Seeps: six springs of light now lie sealed in the Veil and the Deep. Carve into one and it wakes, flooding the open
  cells nearest it, three a second, up to forty. Ore beside the flood is steeped and gives one more of its kind when
  it breaks. Where you dig before the flood arrives decides where it goes. (They show up properly next update.)

## v1.18.185 — 2026-12-02
- Health check: no change on screen. The Pulse outline now matches the burst even in an odd spot (starting inside rock),
  and chord pay was measured against a whole world: twelve chords are a find worth about a third of 20 minutes' mining.

## v1.18.184 — 2026-12-02
- Pulse shows its shot: while you charge, the cells a release would break now get a thin outline (the first bright,
  the rest dimmer), so you can let go the moment it is enough instead of waiting for a full charge. The Guide says so.

## v1.18.183 — 2026-12-02
- Design pass: no change in play. Next up: the Pulse beam will mark the cells a release would break, then M24 the Seep,
  springs of light that flood the tunnels you carve and make the ore beside them richer.

## v1.18.182 — 2026-12-02
- M23 The Chord is complete (v1.18). Chord cells are a little softer (as plain rock), so every chord can be struck whole
  in its 4 seconds even with a starting beam in the Veil; resolving one is as fair in Surge as in Drift.

## v1.17.181 — 2026-12-02
- Chords now read from afar: live ones pulse together, and once you strike one its other cells blink with a ring that
  drains over the 4 seconds. Each cell rings a note as it breaks, a resolved chord sounds whole, a silenced one thuds.
  A seen chord gets a lime three-dot mark on the map (legend: Chord), and the Guide explains them under Resources.

Older entries: `archive/changelog-*.md` (latest: `changelog-v1.16.171-v1.17.180.md`).
