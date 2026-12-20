# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.32.321 — 2026-12-20
- A world code now opens from a link: add `?w=` and the code to the game's address. If your world has ended, the
  New Cycle card opens with that code filled in. Otherwise the title says the world waits until you finish this one
  (with Forget), and the next New Cycle offers it. A mistyped link says so and keeps nothing.

## v1.32.320 — 2026-12-20
- When pink Prisms ▲ are all that stand between you and a Core upgrade, the Core Matrix now ends with a line saying
  where they grow (past 32 cells, in the Veil; in Surge, Glitches drop them too), and the hint at the bottom says it
  until you carry or bank one. The Guide's Prism line now says where they grow and what they buy.

## v1.32.319 — 2026-12-20
- Behind the scenes: the game's health check now remembers the results of its long balance simulations and reruns
  them only when the game code they read changes, so checks finish sooner and fixes reach the site faster. Nothing
  changed on screen.

## v1.32.318 — 2026-12-20
- Design pass: a fresh world's first ten minutes were played in Drift and Surge on a phone. Next up: once every Core
  upgrade needs pink Prisms ▲, the game will say where they grow; the Guide's Prism line gets fixed (Research costs ●).

## v1.32.317 — 2026-12-18
- Design pass: Play again and the Cycles sheet were played on three phone sizes (all worked). Next up, milestone M39:
  a World code you share will become a link that opens that world in the game, and the Cycles sheet will show one
  "Play again" per world instead of one per run.

## v1.32.316 — 2026-12-18 — M38 the world remembered
- **Play again:** on the Cycles sheet each World code now copies with a tap, as on the Ending. When your world is
  finished, each coded cycle also has "Play again": it opens New Cycle with that code already filled in; tap Begin.
- The Guide's World code row adds "The Cycles sheet keeps each world's best run". Milestone M38 complete.

## v1.31.315 — 2026-12-18
- Tapping the World code twice in a row now keeps "Copied" on screen its full moment (before, the first tap's timer
  could switch it back early). A health check of the newest screens found nothing else.

## v1.31.314 — 2026-12-17
- **This world:** finish a world you began from its code again and the Ending shows "This world · run 3 · best …"
  (or "new best"); the Cycles sheet marks each run of that code "run k of n" and its best run "· best".

## v1.31.313 — 2026-12-17
- No change in play: a design pass. World codes were played in Drift and in Surge (same world, each in its own mode);
  next, a world played again from its code will show your best run on it, and the Ledger will let you play it again.

## v1.31.312 — 2026-12-17 — M37 the World code
- **Play a world from its code:** the New Cycle card has "Have a world code?". Type a code from an Ending or the
  Ledger (yours or a friend's) to begin that same world and leaning, in your own mode, then compare Ledger rows.
  A mistyped code says so and starts nothing. The Guide's Leanings card has a World code row.

## v1.30.311 — 2026-12-17
- A finished New Cycle now has a **World code** (like `1TVS-MAN5`): it names that world and its leaning. It shows on
  the Ending card (tap it to copy) and on each row of the Cycles sheet. Typing a code to play that world comes next.

## v1.30.310 — 2026-12-17
- No change in play: a health check of the Antipode's newest parts (its tougher shell, the steady pin, ore boring)
  found nothing wrong. Older notes moved to the archive.

## v1.30.309 — 2026-12-17
- The Antipode no longer stays stuck on an ore vein: pinned against crystal, prism, lumen, tide or calx, it bores through
  like rock (the ore is lost, nothing drops), so every pin ends after a few bores. Bedrock and sites still hold it.

## v1.30.308 — 2026-12-17
- Planning only, no change in play: the Antipode will soon bore through ore veins too (so it never stays stuck open on
  one), and the next milestone is the World code: a short code on the Ending and the Ledger that starts the same world
  again, for you or a friend.

## v1.30.307 — 2026-12-16
- Fix: the Antipode's shell no longer blinks while you settle. Held still near the spot that pins it, small drifts used
  to shut and reopen it every few frames (so it never bored and its open sound repeated); now it stays open until you
  really move, and it bores through as it should.

## v1.30.306 — 2026-12-16
- M36 the Antipode is complete (v1.30). It is a little tougher now (240 strength, was 150): a fight that reads its
  mirror well takes about as long as the Crucible's, in Drift and in Surge alike.

## v1.29.305 — 2026-12-16
- Fix: the Antipode no longer answers an old Pulse burst. A burst fired before it rose (or during its rise) used to
  send a return shot the moment it woke; now only a burst fired while it is up gets one.

## v1.29.304 — 2026-12-16
- The Antipode can no longer get stuck shut with its outline just inside a wall: any spot of rock it can't reach now
  pins it open. It has its own sounds (a low turning tone as it rises, two notes as its shell opens, a dry tick per
  bore, a falling chord when undone), a gold rhombus on the minimap and map with an "Antipode" legend row, a Guide
  entry under Bosses, and the ending now counts bosses "n / 4". The landscape map legend packs a little tighter.

## v1.29.303 — 2026-12-16
- Design pass (no change on screen yet): the Antipode was played on phones in both modes. Found that it could get stuck
  shut with its outline just inside a wall; the next update makes any such spot pin it, then adds its sounds, map mark,
  Guide entry and a "4 / 4" bosses line at the ending.

## v1.29.302 — 2026-12-16
- The Antipode now looks the part: a banner with its name and health bar while you fight it; when rock pins it, its
  shell visibly splits into two plates and its outline at the spot it wants pulses; every cell it bores through keeps
  a pale-gold rim for two seconds. As it rises, a ring closes in on it. Its sounds, map mark and Guide entry come next.

## v1.29.301 — 2026-12-16
- The Antipode fights back in Surge: hold your beam on it while it roams free and, a moment later, it fires your own
  beam back at you from its mirror spot (its line shows the instant you fire). Pin it against rock first and its beam
  is buried in the stone. In Drift the line is drawn but never hurts.

## v1.29.300 — 2026-12-16
- The Antipode's lair now closes round it as it rises: a round room of rock with one doorway, the way you came in. Stand
  a couple of cells from the middle and its mirror spot falls in that rock, so it is pinned within reach of an ordinary
  beam on every side but the doorway's (before, the open cave round the lair often left it nowhere to be pinned).

