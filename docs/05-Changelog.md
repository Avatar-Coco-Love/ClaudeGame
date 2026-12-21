# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.35.336 — 2026-12-21
- On a phone the core now buzzes in your hand: a light tick as cells break, a pulse when you bank cargo, a triple pulse for
  an upgrade, a knock when you take a hit, a long swell when a Spire relights. Settings → Vibration turns it off.

## v1.35.335 — 2026-12-20
- On phones the title screen's Settings, Guide and Tutorial buttons, and the tutorial card's Title button, are now full
  finger-size (44 px), like every other button.

## v1.35.334 — 2026-12-20
- Refract: once a Core Matrix row needs Prisms ▲ you don't have, it shows a second price, "or ◆n", that pays the missing
  ▲ in Shards ◆ (12 ◆ each; your own ▲ go first). Your Shards always have a use, and going out for ▲ still pays far better.
- The hint now says where ▲ grow, and that you can refract, even when an anomaly is near.

## v1.35.333 — 2026-12-20
- Planning: the next stretch is about steady rewards. Soon, once the first upgrades are bought, Shards ◆ will be able to
  stand in for missing Prisms ▲ at a price, and phones will buzz gently as you mine. Nothing changes on screen yet.

## v1.35.332 — 2026-12-20
- Behind the scenes: the phone-layout and world-code checks wait for the game to be ready instead of sleeping a fixed
  time, so every update reaches you a little sooner. Nothing changes on screen.

## v1.35.331 — 2026-12-20
- The map (N) now rings the Spire band: two faint dashed circles about the Nexus, 64 and 74 cells out, show where the
  five Spires stand until you've found them all. The legend's Spire row reads "Spires" beside a dashed ring, and the
  Guide says so too. The minimap is unchanged.

## v1.34.330 — 2026-12-20
- The "Prisms ▲ grow past 32 cells…" hint is a word shorter, so on the smallest phones with Large text it fits on two
  lines and no longer runs into the Core Matrix button.

## v1.34.329 — 2026-12-20
- The goal line now says how far you are: "Relight five dormant Spires, 64–74 cells out (you: 41)", the number counting
  up live as you dig away from the Nexus.

## v1.34.328 — 2026-12-20
- Design pass: the road to the first Spire was played and measured. Next up: the goal line will say how far out you
  are, and the map will ring the band where the Spires stand until you've found them all.

## v1.34.327 — 2026-12-20
- On phones 381–480 px wide (most phones in portrait) the hint now wraps onto a second line instead of being cut with
  "…": the goal line ("…find and relight them"), Surge's ▲ line ("…Glitches drop them too") and the facet line read whole.

## v1.34.326 — 2026-12-20
- A found Spire says what it needs: standing inside one reads "This Spire needs 80 ▲ (n fed): bring Prisms", or
  "Feeding the Spire: n / 80 ▲" while your ▲ flows in. Away from the Spires, once you've met one, the hint says
  "Spires take 80 ▲ each: Prisms grow past 32 cells". M40 the goal said is complete (v1.34).

## v1.33.325 — 2026-12-20
- Health check: on the Cycles sheet, copying a second world code right after the first no longer leaves the first
  row's label stuck on "Copied".

## v1.33.324 — 2026-12-20
- The world's goal is said: after your first upgrade, until you find a Spire, the hint reads "Five dormant Spires wait
  past 64 cells out: find and relight them". The Guide has a Spires paragraph, and the tutorial's finish card names them.

## v1.33.323 — 2026-12-20
- Design pass: sharing a world link was played from copy to open on phones. Next up: the game will say the world's
  goal (find and relight the five Spires) before you stumble on one, and a Spire will say how much ▲ it needs.

## v1.33.322 — 2026-12-20 — M39 the world link
- Copying a world code now copies a link too: "Lumen Core world 008F-1SPB" and the game's address with that code, so
  a friend who taps it opens that world. The Cycles sheet now shows one "Play again" per world, on its best run.
  The Guide's World code row says a code can be shared as a link.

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

