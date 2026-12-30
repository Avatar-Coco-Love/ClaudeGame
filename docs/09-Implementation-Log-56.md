# 09 — Implementation Log, part 56

Continues `09-Implementation-Log-55.md` (part 55 at 7.9 KB after session 431). Newest at the end.

## Session 432 — Design: the map's opening view; the Burrower read again (v1.40.373, D-524, D-525)
- **The map, played with bot saves** at 0.3, 1.5 and 4 min in both modes, today's build beside a prototype, on four screens. Today a new world is a 58 px blob in a 358 px square. On the explored box the same moment fills 145 px and ores, veins and sites can be told apart; a trip out keeps
  the Nexus, the way and you in one picture, where today's window on the core cut the far end off (Surge, minute 4). The Spire rings do leave it; "Spires: 64–74 cells out" low in the map says what they said, and more exactly.
- **Run the prototype against every test that opens the map before writing the spec:** 22 files, three fail, all because they start from 160. The build knows its list.
- How fast a bot explores (12 seeds a mode): 84–88 cells across after 1 min, 146–156 after 5, over 160 after 8–12. So the change lives in the first minutes, longer for a person.
- **S-120b as specced misses by 0.001** on today's movement (Kiln, Drift 0.951). The shipped Burrower misses by far more, as it did in Design 427: Surge 0.979 and 0.986, gap 0.094 and 0.110; the smoke's gate passes on its 32 seeds on the old trip.
- **Temper as shipped fails on seeds 1–96 (0.741) and passes on 97–192 and 193–288 (0.930, 0.941).** Pooled 0.859. The smoke's 32 pass. No fault in play: too few veins a set.
- **A bot fault, open for Build 435:** `temperrun` flips between a vein and its mining at exactly 30 cells, 515 and 427 times in two Drift runs. Found by asking why one column ("left") read 942. An odd total in a passing run is worth one look.
- Read for cuts: nothing new is specced before the friends' round (Q-081, Q-082 wait for it too). No bugs in play. No gameplay code.

## Session 433 — the second round of players' feedback, taken down (v1.40.374, D-526, D-527)
- An owner ask in Build 433's place (S-122 waits). Two players' messages and the owner's notes: 28 items and 3 to keep, checked against the code, the owner asked by multiple choice. No gameplay code.
- **B-198** (open) Continue takes the save's mode whatever card is picked. **B-199** (open) `setMode('drift')` leaves live hunters: run in the sim, one Tracer before, one after. **B-200** (open) an Anomaly of a kind already active is refused in silence. **B-201** (open, not reproduced) a currency that "doesn't add to my total".
- **Run, not a bug:** the facet puzzle. All 256 patterns can be solved from any other; one dark facet needs 5 hits, the worst 8.
- Observed: most of the list is not missing content but content not explained. The Log, the Relay pick-up, the Wanderer's sound and Arc's jumps all exist, and players asked for each.

## Session 434 — Build: the modes tell the truth, plain words (v1.40.375, D-528)
- **B-198 fixed:** the title's cards are New World's alone; Continue, New Cycle and New World each name their mode. **B-199 fixed:** a mode switch clears the hunters, either way. Drift's text says creatures may take cargo.
- The ten approved texts are in, from `src/words.js`. Each claim was read against the code first: three were not true as written (Ward, old work, Seep's number) and got the smallest change.
- `tests/words.cjs`: six of its nine checks fail on v1.40.374; the claims, the fit and the Craft tab pass there by nature.
- **Observed:** in landscape at 568 px the hint cut every long line with "…", Large or not; no test looked there (`hintwrap` is portrait). Wrapped now outside the Nexus.
- S-72's own check asked for the behaviour B-199 calls a bug ("a mode switch keeps the Tracer"). A test can hold a wrong rule for years; a player's words found it.
- F-9, F-11, F-18, F-20 and F-25 have their words, not their cards or a recall: left open in `04-Roadmap-13.md`.
