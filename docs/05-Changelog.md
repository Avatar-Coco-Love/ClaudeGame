# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.24.270 — 2026-12-10
- The Triad now shows its rules. A linked tether is a bright line with a glint running along it and its Nodes wear a
  pale shield ring; rock between two Nodes snaps the line into sparking stubs and the open Nodes flicker. Bare, the
  Heart's edge breaks open and pulses, and a thin arc round each fallen Node shows when it returns. It has its own
  sounds (a snap, a re-knit, the rise, the break, a low tone while the Heart is bare), a violet mark on the map and a
  "Triad" legend row, a Guide entry under Bosses, and the ending counts it: "Bosses n / 3".

## v1.24.269 — 2026-12-10
- Bosses now look and sound like bosses. Near the Gyre, the Crucible or the risen Triad, its name and a health bar
  appear at the top of the screen (on phones, beside the map, clear of the buttons), a low pulse joins the music
  (Music volume and Mute apply), and the Gyre's and Crucible's bodies get a breathing bright frame no rock has.

## v1.24.268 — 2026-12-10
- The Triad now fights back in Surge: its Heart chases you, a linked tether that sweeps over you hurts (it flashes as it
  re-arms), and a Node you open fires embers at you until you cut it. Drift keeps the fleeing form.

## v1.24.267 — 2026-12-09
- A third boss rises: once the Gyre and the Crucible are both down, the Triad wakes under the Crucible's lair. Its three
  Nodes are shielded while linked; rock between two Nodes cuts their link. Herd it into a tunnel, break all three Nodes,
  then beam the bare Heart before they come back.

## v1.24.266 — 2026-12-09
- No change in play yet: a third boss is planned. The Triad, a moving three-piece boss, will rise under the Crucible
  once both bosses are down. It is shielded in open caverns, so where you fight it matters.

## v1.24.265 — 2026-12-07
- Worlds that lean toward knots, chords, seeps or bolides now build as quickly as a plain world (they took up to 15 %
  longer). Every world is laid out exactly as before. Older update notes moved to the Version history archive.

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
