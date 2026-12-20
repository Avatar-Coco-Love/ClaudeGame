# 06 — Decisions log, part 68

Continues `06-Decisions-67.md` (part 67 at 7.1 KB after D-452; same rules: supersede, never edit; list rejected
alternatives). D-453 on.

## D-453 — after M38: M39 the world link while Q-067 waits (Design 376)
- Play steps (`11`) still go first the day Q-067 is answered (D-427; still open). Until then **M39 the world link**
  (`07-Build-Specs-56.md`): S-110a a `?w=` address opens that world (an ended save: the New Cycle card filled; else
  the code waits in settings with a title line until New Cycle); S-110b the copied text carries the link, and the
  Cycles sheet shows "Play again" only on each world's best run.
- Why: Design 376's play-test found M38 right on three phone sizes, but a code still travels only as typed characters
  (a friend tapping a shared message gets nothing) and one world shows a "Play again" per run (5 buttons for 3 worlds).
  Two small slices finish the World code's sharing purpose with no new system, save shape or runtime dependency.
- Q-081 stays **no**: a player with no finished cycle keeps the link waiting, not a world begun past the Hearth.
- Rejected: a new ring and the supporter purchase (still parked, D-446); a daily world and ghost runs (cycle depth /
  a recording system with no play data, D-450); `navigator.share` and a time to beat in the link (Q-082); a link that
  starts the world at once with no card (skips the card that says the bank and Spires start over, as D-452).

## D-454 — the ▲ wall gets a sentence first: S-110c before S-110a (Design 377)
- A fresh New World's first 10 minutes (bot, 12 seeds × both modes; Playwright 360 × 640) reach every Core row at level 2
  by ~4 min; level 3 needs ▲, which grows only past 32 cells (Surge also drops it from Glitches), and nothing on screen
  says so. **S-110c** (`07-Build-Specs-56.md`) adds one line on the Core tab and in the hint slot while ▲ alone blocks
  every row, and fixes the Guide's ▲ line (B-173). Build 378 = S-110c; then S-110a, S-110b (M39) as planned.
- Why first: `04-Roadmap-10` item 4 puts onboarding before testers; a prism-seeking bot clears the wall in ~2.5 min, so
  the gap is information, not tuning. It also evens the modes: Drift saw no ▲ by 10 min on 10 / 12 seeds, Surge on 5.
- Rejected: cheaper level 3 (◆ only) or prism nearer the Hearth (reshapes every world's economy and the gates' numbers
  for a reading problem); a map arrow to the nearest ▲ (the Scanner's job, a Research reward); a tutorial lesson 7 (the
  wall comes ~4 min in, long after the 6 lessons; the arena has no Veil).

## D-455 — the bot gates are cached by what they read (session 378, owner ask)
- `tests/gates.cjs` stores each passing gate's stdout in `tests/gatecache/<key>.txt` (committed). Key = sha256 of the
  tool, its args, the Node version, and the path + bytes of every file the tool imports (static and dynamic imports
  followed through `tools/` and `src/`; a tool that uses `child_process` keys on every tool's closure). `src/config.js`'s
  `VERSION` line is left out (every PR bumps it; no gate imports it, checked), so a PR reruns only gates it touched. A failing
  gate is never cached. `GATES=fresh` ignores the cache. The smoke prunes keys no SMOKE gate has, ignores the cache
  in its "no file changed" check (D-380), and prints a `GATES` line (from cache / ran).
- Why: measured 4 cores: the 30 gates are ~2,940 CPU-s (7 of them 60 %), the node phase 832–1,009 s of a 1,596 s run.
  The sims are seeded (D-082), so the same files give the same stdout: a smoke check reruns `featrun` and compares.
- Checks: imports followed transitively, VERSION ignored (both fail on the unfixed code, proven), key differs by args,
  fresh = cached.
- Rejected: hashing all of `src/` (any UI change reruns every gate); fewer seeds in smoke (weakens the gates: a
  design decision, logged as debt); caching outside the repo (dies with the container, so only reruns gain).

## D-456 — S-110c built: the ▲ wall rule (Build 379)
- `prismwall.js prismWall(g)`: the Core rows the tab shows (Drift's hidden Integrity at 0 skipped), not maxed; none
  affordable; each short of ▲; the bank covers the rest of the cheapest. The hint (`prismWallHint`) also needs 0 ▲
  carried and banked; the tab line does not (1 ▲ of 3 still reads the wall). `PRISM_D` in `config.js`, cells unchanged.
- Rejected: counting the hidden Drift Integrity row (its level 0 costs no ▲, so the line would never show in Drift);
  a pink style for the line (the spec's `.research-hint` gold matches the Research tab's Lumen line, one look for both).

## D-457 — S-110a built: the world link rule (Build 380)
- `worldcode.js` `linkCode(search)` (via `decode`: "XXXX-XXXX", 'bad', or null) and `dropLink` (every other param kept
  as written, so `?dev` stays `?dev`, not `?dev=`). `worldlink.js` (main.js at 592 lines) reads it once on load,
  `history.replaceState` drops `w`; a good code is kept in settings `linkCode` (shape-checked in `settings.js`), never the save.
- An ended save opens New Cycle filled at once; any New Cycle's field is filled from `linkCode`, any Begin clears it.
  Mid-cycle / cycle 0 / no save: the title line ("finish this world" from cycle 1, "your first world" before) + Forget.
- Beyond the spec: with an ended save the kept code's line reads "World … waits: New Cycle begins it" (a cancelled card
  would otherwise leave the code invisible). Rejected: rewriting the address with URLSearchParams (turns `?dev` into
  `?dev=`); keeping a bad code to show later (nothing to begin; the note lasts one load).

## D-458 — S-110b built: the share text and one "Play again" per world; M39 ✅ v1.33 (Build 381)
- `worldcode.js` `shareText(code, location)` = "Lumen Core world <code> <origin + path>?w=<code>"; `copyCode` writes it
  (the selection fallback still selects the bare code, which is what is on screen). S-110a's `linkCode` reads it back.
- The Cycles sheet's "Play again" sits only on a world's `bestCycle` (no timed run: its latest row). Rejected: a
  "Share" button beside the code (a second control per row, against the sheet's height problem); the full `href`
  (it would carry `?dev` or other params into a friend's link).

## D-459 — M40 the goal said: S-111a / b, onboarding before a fifth feature (Design 382)
- M39 played end to end on phones: copy → link → each of the three title states, as specced. The gap found is older:
  no screen names the world's goal before a Spire is met, Spires stand 64–74 cells out, and a near-ore bot saw one on
  4 / 24 fifteen-minute runs. **M40** (`07-Build-Specs-57.md`): S-111a the goal line (hint after the first upgrade,
  Guide "Spires" paragraph, tutorial card line), S-111b a found Spire says it needs 80 ▲. Build 383 = S-111a. → v1.34.
- Why now: `04-Roadmap-10` item 4 (onboarding first) and D-454's lesson: a missing sentence, not a missing system. It
  also shortens a friend link's wait honestly, so Q-081 stays **no**.
- Rejected: a map pointer to the nearest Spire (undoes exploration; the Scanner is that reward); a tutorial lesson 7
  (fenced arena, no Spire); moving Spires nearer (reshapes every world and the boss / gate numbers for a reading gap).

## D-460 — S-111a the goal line reads seen Spires, not `spireCount` (Build 383)
- `goalHint` (`spirehint.js`) is on outside the tutorial, with ≥ 1 upgrade and no Spire `seen`; after the ▲-wall line, before
  the ◆ line. Seen is `spiresSeen(g)`: `g.spireCount` (S-111a's wording) is set only on a sighting this session, so a reloaded
  save with a found Spire would have shown the line again. Guide "Spires" paragraph (in Modes, after Tutorial); finish card line.
- Rejected: initialising `spireCount` on load (a second source of truth for one fact); the line from mined count instead of
  an upgrade (the first minutes keep their mining lines, D-459).
