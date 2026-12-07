# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.24.264 — 2026-12-07
- Seams pay more: a clean cut now gives 5 ◆ and 4 ▲ in the Veil, 7 ◆ and 6 ▲ in the Deep (was 3 + 1 / 4 + 2),
  so one is worth about the same as mining for the time it takes, in Drift and in Surge alike.

## v1.24.263 — 2026-12-07
- Design pass: Seams play-tested on phones in Drift and Surge, Veil and Deep (cut clean, snapped, map, Guide); no bugs.
  The next builds are planned: a balance check for the Seam's prize, then a "Grained" world leaning with twice the seams.

## v1.24.262 — 2026-12-07
- Seams now speak: a soft click for each cell cut along the grain, a copper chime when one is cut clean, a dry crack when
  it snaps, and a warning tick if your beam rests on a cell that would snap it. The cap at the open end pulses. Seen
  seams show on the map as a copper line ("Seam" in its legend), and the Guide has a Seam row.

## v1.24.261 — 2026-12-07
- New in the Veil and the Deep: **Seams**, short bent lines of pale copper rock with a grain line through them. Cut one
  from an end, cell after cell along its grain, and its last cell pays shards and a prism ("Seam cut clean"). Break one
  anywhere else and it snaps into dense rock, the prize gone. A bright cap marks each cell you can cut next. Three a ring.

## v1.24.260 — 2026-12-07
- Health check. The Cycles sheet's "No cycle finished yet." note is now a proper list row, so screen readers read the
  sheet as one list. No change in play.

## v1.24.259 — 2026-12-06
- The title's cycle line in a leaning world now shows that leaning's own best time ("Cycle 3 · Heavy · best 12m 40s"),
  or "first Heavy run" until you finish one; it no longer shows a Plain run's time as if it were the leaning's.

## v1.24.258 — 2026-12-06
- No change in play: the Ledger was played end to end and the next milestone is planned, the Seam: a bent line of
  grain rock that pays when you cut it from an end along its grain, and snaps if you break it anywhere else.

## v1.24.257 — 2026-12-06
- The Ledger is complete (M30): from cycle 1 on, tap the cycle line on the title to open "Cycles", every finished
  cycle on its own line, newest first: its leaning (or Plain), its time and how many Spires you lit in Drift and Surge.

## v1.23.256 — 2026-12-06
- The New Cycle card now reads your Ledger: under each choice it shows your best time for that leaning (or for
  Plain), or "Not finished yet" when you have never finished one, so you can see which worlds you still have to beat.

## v1.23.255 — 2026-12-06
- Health check, no change in play: the newest code (the Ledger and Leanings) was reviewed and found sound, and the
  game's own test run got steadier (a timing check no longer trips on a busy machine; a run notices files edited
  while it was going).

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
