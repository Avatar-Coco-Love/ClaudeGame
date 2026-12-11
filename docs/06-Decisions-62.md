# 06 — Decisions log, part 62

Continues `06-Decisions-61.md` (part 61 at 7.6 KB after D-405; same rules: supersede, never edit; list rejected
alternatives). D-406 on.

## D-406 — The tutorial is the next milestone, M33; S-102d after it (owner, Design 332; resolves Q-076, supersedes D-394's order)
- Owner (2026-12-10): "I think the tutorial should be the next milestone." M33 the Tutorial (S-104a…d, `07-…-49`) goes
  next; S-102d (the Grained leaning, M31's last slice) follows M33 ✅. M27's store slices still wait on Q-067 / Q-068.
- Pillars: 4 (the tutorial is the core loop itself, earn → carry → bank → spend, taught as one closed loop) and 2
  (lesson 6 shows Surge beside Drift: one world, the same rewards). It replaces the first minute's teaching by seed luck
  (Design 332: the anomaly line came before the shards line).
- Minors follow ship order (D-357): M33 ✅ = v1.26, M31 ✅ = v1.27. The run: 4 slices + Audit 334 + Design 337 = 6
  sessions (D-404).
- Rejected: S-102d first (one small PR closing M31, but the owner named the tutorial next, and M31's seams already play
  in full; the Grained leaning only adds an offer); the tutorial as one PR (4 reads, the 3-PR cap); folding the
  tutorial into the Guide (text, not play).

## D-407 — Tutorial shape: a fenced arena from a fresh small world, six lessons, never saved (Design 332)
- A fresh 160 world (new seed each time, as asked) with a bedrock ring `TUT_R` = 14 cells round the Nexus; inside, plain
  Hearth rock and one seeded shard vein (own salt). Lessons in fixed order: Move, Mine, Shards, Bank, Upgrade, Surge,
  each ending on realized state (pillar 5: intent vs realized), shown one at a time in the hint slot as "n / 6".
- It starts in Drift (calm to learn the hands), then lesson 6 switches to Surge at the Nexus for one Glitch: both modes
  met, neither first in standing (the finish card names them equals). Never saved; the player's save is untouched.
- Entry: a third button in the title's Settings / Guide row (the title is 557 / 568 px at 320 × 568 with a save: no room
  for a row). First run (S-104c): an offer card on the first New World, Skip = today's start; a Settings flag, no save
  format change.
- Rejected: a hand-made fixed map (the owner's friend asked for a new map each time); a new 48-cell world profile (every
  site system keys on 160 / 256); teaching in the player's real world (a tutorial must not risk their save); forcing
  it on a first run (skippable, as asked); lessons ticked by buttons (a tap proves nothing); teaching Scanner, beam
  modes, crafting or sites (the in-play hint line does; Q-077); a tutorial reward (power from a menu, D-062).

## D-408 — The mid-build Surge Triad stays as tuned (Design 332)
- `bossrun --boss=triad --build=mid --seeds=4`: Drift 4 / 4 down (med 3.75 min), Surge 1 / 4 (deaths med 8.5: Glitches
  16, boss 7, Burrowers 5; the bot never retreats, the boss route's rule). Build 331's 8 seeds: 7 / 8 and 2 / 8.
- The Triad is the capstone (needs Gyre and Crucible down first), met with a top build; most mid-build deaths are the
  Kiln's foes, not the boss. No tuning: mid-build runs are advice, not a gate (D-167; Q-034 closed by D-173).
- Rejected: easing Surge for the mid build (would undercut the top-build gate's 1.5–2× band, D-405); a mid-build gate
  (a bot that never retreats measures the route, not the fight).

## D-409 — S-104a as built: lesson 3 counts carried + banked; the arena's cut (Build 333)
- Lesson 3 ends at ◆ carried + banked ≥ 8, not cargo alone: a player who flew home with part of the vein would
  otherwise never hold 8 again (the vein is exactly 8 cells at min yield 1). Lesson 4 stays banked ≥ 8.
- The ring is a band `TUT_BAND` 1.5 cells wide (d in [14, 15.5)), so no diagonal gap: `tutorial.cjs` floods 8-connected
  on 64 seeds. The vein: the 8 cells nearest the chamber in a strip |across| < 1 along a seeded bearing, from 1 cell past
  the chamber wall; anomaly sites inside are made `void`. The Tutorial button goes last in the Settings / Guide row.
- main.js: 4 new lines (import on the toast line, the button, `makeTutorial`, the step + toast) and the hint head; the
  HUD key carries the step, so a lesson change redraws the hint.
- Rejected: lesson 3 on cargo only (a soft lock above); a hand-placed vein (one fixed layout reads as a level, D-407);
  a 1-cell ring (diagonal leak risk); a `game.js` guard for weather / rifts (each roll site returns on `game.tutorial`).

## D-410 — The boss banner is placed on show, on a resize and every 0.25 s (Audit 334)
- `updateBossBar` measured 12 HUD boxes every frame (Audit 330 debt: 0.28 ms at 4× CPU). Now `place()` runs when the
  banner first shows, when the window size changes, and at most every `PLACE_EVERY_MS` (250) otherwise; the bar width
  still follows health each frame. `bossbar.cjs`: ≤ 5 measures in 60 frames (old code: 320 rect reads vs 40), re-placed
  at once on a turn to 844 × 390.
- Rejected: a ResizeObserver on all 12 boxes (more code, misses hint text that reflows without a box resize); placing
  only on resize (the hint and action column change while the banner is up, so it could sit on a box for the fight).

## D-411 — The tutorial's lessons 5–6 and finish card (Build 335, S-104b)
- 5 Upgrade ends at `stats.upgrades` ≥ 1 (lesson 4's 8 ◆ pay level 0). 6 Surge reads "Surge: Glitches hunt · switch in
  the Core Matrix", then "Beam the Glitch"; ends at `stats.glitches` ≥ 1. `tutorialStep` holds natural spawns in every
  lesson (`spawnTimer` = ∞, the world is never saved) and, in lesson 6 in Surge with no Glitch alive, sends one tier-0
  Glitch at `TUT_GLITCH_AT` 12.5 cells on a `'tut-glitch'` bearing, down a 2-wide lane cut from there to the chamber (the
  arena is solid rock: a Glitch spawned in it could never move). A death or a give-up empties the list: it comes again.
- The card (`tutcard.js`, `#tut-done`, the ending's look) shows on the frame lesson 6 ends and holds the world. New World
  clicks the title's own button (its confirm; a cancel keeps the card); Title = ≡; back / Esc dismisses it in the arena.
  The "Tutorial complete" toast is gone (the card says it). main.js: 1 new line + 3 edits.
- Rejected: a Glitch from the normal timer (random place and time, a soft lock in rock); one spawned in the chamber (the
  Nexus burns it before the player beams); a lane cut when the arena is built (an open tunnel from the
  start pulls the eye off the vein in lessons 1–3); a
  third card button "Keep playing" (back already does it).

## D-412 — The tutorial's first-run offer (Build 336, S-104c)
- `tutoffer.js`: New World with no stored save and `settings.tutorialAsked` unset shows a card ("New here?" · Tutorial
  / Skip, the finish card's look; Tutorial focused). Skip and back / Esc start the world in the chosen mode; Tutorial
  runs the title's button. Either answer, and any run from the title's Tutorial button, sets `tutorialAsked` (Settings,
  no `SAVE_FORMAT` change). main.js: 2 lines. Tests: `pinworld.newWorld` skips the offer while the seed is pinned.
- Rejected: asking on page load (before the player picks anything); asking again after a title tutorial (they found
  it); a "don't ask again" box (one answer already settles it); storing the flag in the save (a New World clears it).
