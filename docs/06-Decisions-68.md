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

## D-454 — the bot gates are cached by what they read (session 377, owner ask)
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
