# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.23.254 — 2026-12-06
- The Ledger begins: every finished cycle now remembers its leaning. In a leaning world the ending card names it
  ("Leaning: Knotted") and, from your second finish of that leaning, its best time ("Best Knotted"). On small phones
  the card packs tighter so every row and both buttons fit without scrolling.

## v1.23.253 — 2026-12-06
- Planning only, no change in play: every leaning was played from the New Cycle card. Next up, M30 the Ledger: each
  finished cycle will remember its leaning, and the New Cycle card will show your best time for each one.

## v1.23.252 — 2026-12-06
- Milestone M29 Leanings is complete (v1.23). Every leaning was replayed across many worlds, in both modes and both
  world sizes: twice the knots, chords, seeps or bolides still pays fairly per site, Drift and Surge come out even,
  and a leaning world starts as quickly as a plain one. No numbers needed changing.

## v1.22.251 — 2026-12-06
- A leaning world now says so: the start toast reads "Cycle 2 · Knotted: twice the knots", the big map's legend opens
  with "Leaning: Knotted", and the Nexus tab's top line names it. The New Cycle card shows each leaning's map mark,
  and the Guide has a Leanings card (dim until your second cycle).

## v1.22.250 — 2026-12-05
- A full cargo hold is now said once: the bottom hint "Cargo full — follow the arrow back to the Nexus" stays until
  you make room, with no toast repeating it above.

## v1.22.249 — 2026-12-05
- Leanings: from your second cycle on, New Cycle opens a card with two leanings for the next world (for example
  "Knotted — twice the knots") and Plain. A leaning world holds twice that kind of site; the title names it. Esc or ✕
  cancels and keeps your world.

## v1.22.248 — 2026-12-05
- Planned the next milestone, Leanings: from your second cycle on, a New Cycle lets you pick which way the next world
  leans (twice the knots, chords, springs or bolides), or keep it plain. Nothing changes in play yet.

## v1.22.247 — 2026-12-05
- Behind the scenes: the code that lays out a new world moved into its own file. Nothing changes in play; every
  world is set up exactly as before.

## v1.22.246 — 2026-12-05
- A new world sets up a little faster: the hidden sites (springs, bolides, knots, veins, vents, lairs) are placed in
  one pass instead of three. Every world's sites are exactly where they were.

## v1.22.245 — 2026-12-05
- Version history now titles v1.22 for the milestone it actually finished, the Knot (it said Store readiness).
- Behind the scenes: older changelog entries and logs moved to the archive; "Older versions" still shows them all.

## v1.22.244 — 2026-12-05
- Knots now have their own "Knot" row in the map legend, with the ivory loop, while one you've seen is still on the map.
  That completes the Knot.

## v1.21.243 — 2026-12-05
- Planning: knots get their own row in the map legend next. On the narrowest phones with Large text the legend may
  run to a sixth line for it (checked: it still fits under the map, and the map stays the same size).

## v1.21.242 — 2026-12-05
- Knots pay less, to match the ore their moat already gives: a Veil knot now pays 2 ◆ + 1 ▲, a Deep knot 3 ◆ + 2 ▲.
  Cutting the tight ring right round a knot is still about as good as mining (and quick); a wide ring pays less.

## v1.21.241 — 2026-12-05
- Knots now show on the map: a seen knot is marked with its pale ivory loop until you free it or it shatters.
- The Guide has a Knot row: carve a ring round it, never cut it; the marked cells still tie it.

## v1.21.240 — 2026-12-05
- A new world starts a touch faster: knot placement no longer works out the Kiln's sites twice.

## v1.21.239 — 2026-12-05
- Knots: once you have cut half of a ring round a knot, each rock cell that still ties it shows a faint ivory square,
  so you can see exactly what is left to cut. The old islet outline (which rarely appeared) is gone.
- A beam that only brushes a knot as a ring cell breaks no longer ticks or shows "don't hit it"; holding the beam on
  the knot still warns you.

## v1.21.238 — 2026-12-05
- Planned (no change on screen yet): after play-testing knots, the next update marks the exact rock cells that still
  tie a knot once you have cut half a ring round it, and stops the warning tick from firing when your beam only
  brushes the knot while you carve correctly.

## v1.21.237 — 2026-12-05
- Knots now have their own look: a pale interlaced loop on a dark cell. As you carve close round one, a faint outline
  traces the rock still joined to it, so you can see the islet forming and which cell still ties it. Hitting a knot
  gives a warning tick and a hint; freeing one chimes and shows "Knot freed +8 ◆ +1 ▲"; breaking one cracks dully.

## v1.21.236 — 2026-12-05
- New in the Veil and the Deep: knots, 4 in each ring, sealed in rock. Carve a ring round one until it stands alone
  (or with at most 8 rock cells round it) and it pays shards and prisms; beam the knot itself and it shatters for
  nothing. Its own look, sound and map mark come next.

## v1.21.235 — 2026-12-05
- Behind the scenes (no change on screen): a health check; the toast code moved to its own file, and the HUD layout
  test now also covers a 393×760 phone.

## v1.21.234 — 2026-12-05
- Desktop: with more than one kind of placeable carried, the dim strip of the others now sits beside the count on the
  ✦ button instead of under it, so the count no longer overlaps it (also with Large text).

## v1.21.233 — 2026-12-05
- Planned (no change on screen yet): the next gameplay chapter, Knots: glowing knots sealed in the Veil and the
  Deep that pay out when you carve a ring of tunnel all the way round them, without hitting the knot itself.

## v1.21.232 — 2026-12-04
- Version history: "Older versions" now loads at least 20 entries a tap, so the early versions are a few taps away
  instead of thirty.

## v1.21.231 — 2026-12-04
- Phones held upright (most sizes): ♪ and ≡ are back at the top, right beside the map. The resource card stacks its
  counts in two columns to make room, and the mode name shows again when you switch modes.

## v1.21.230 — 2026-12-04
- Tablets with a keyboard: pressing your first key while Settings is open (Tab, say) now shows Keys right away,
  without closing and reopening Settings.

## v1.21.229 — 2026-12-04
- Tablets with a keyboard: once you press any key, Settings shows Keys, so you can rebind controls on an iPad or
  Android tablet too. Phones without a keyboard look the same as before.

## v1.21.228 — 2026-12-04
- Planned (no change on screen yet): tablets with a keyboard get key rebinding in Settings, Version history loads
  older versions in bigger steps, and the desktop ✦ button stops crowding its count.

## v1.21.227 — 2026-12-04
- Desktop: ♪ sits over ≡ left of the map, and the named actions (⟂ ◎ ✦ ◇ ❖, with their keys) line up under the map's
  right edge; on screens under 840 px tall they fold into three short rows, so they never reach where you aim.

## v1.21.226 — 2026-12-04
- Phones held sideways and short touch tablets (like 1024×600): ♪ sits over ≡ left of the map, and the actions form two
  rows left of them (✦ ◎ ⟂, then ❖ ◇), all up at the top, far from the aiming thumb.
