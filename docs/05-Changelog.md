# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.19.194 — 2026-12-02
- Growing a world now says so: "The edge has opened: the Shoal lies beyond". In a grown world the full map draws a
  faint dashed line where the old edge was, with an "Old edge" row in its legend; the Guide's Menu card mentions Grow.

## v1.19.193 — 2026-12-02
- Planning only, no change in play. Coming next: in a grown world the full map will show where the old edge was, and
  growing a world will say so with a short message.

## v1.19.192 — 2026-12-02
- An older (smaller) world can now grow in place: on the title, "Grow this world" opens its bedrock edge onto the Shoal
  and Kiln, with 4 outer vaults, Overdrive and the Chart, and keeps your bank, upgrades, Research, map, Spires, Beacons
  and everything you placed exactly where it was.

## v1.19.191 — 2026-12-02
- Health check: a seep you had sealed shut with a Weave keeps its flood when you reload, instead of draining and
  refilling from the spring.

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

Older entries: `archive/changelog-*.md` (latest: `changelog-v1.17.181-v1.18.185.md`).
