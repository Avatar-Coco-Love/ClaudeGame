# 09 — Implementation Log, part 56

Older sessions: `archive/`, the list in `09-Implementation-Log.md`. Newest at the end; continued in part 57.

## Audit 435 — the newest code; a switch no longer costs cargo; B-202 … B-206 (v1.40.376, D-529)
- No subagent tool: sweep in-session (D-232), newest first: `words`, the title's box, `setMode`, `clearHunters`, the hint, then the save, the title's readers of it, `body.js` (S-121).
- **B-202 fixed:** a mode switch deleted what a Tracer, Feint or Pincer on the run had taken (24 items before, 21 after, all three kinds); killed instead, it gave back all 3. The swarm was right already: `clearSwarm` drops a mote's catch.
  The Burrower has nothing to give back: a bite is gone when it is taken (D-147), never in its belly.
- **B-203 fixed** (from 434): a save with an unknown or missing mode threw as the Core Matrix opened (`MODES[mode].blurb`). `saneSave` makes it Drift.
- **B-204 fixed** (from 434): "Now in Drift: …" was a toast, and `#toast` lies under the sheet the switch is in. `words.cjs` read its text and passed; the screenshot showed nothing. `#mode-line` says it now, and the check asks what is on top at that spot.
- **B-205 fixed:** the title's cards took no focus, so the keyboard could not choose a mode there. **B-206 fixed** (old): the Guide opened before Continue read the demo world behind the title: every unlock dim, no ●.
- Small: "For 1 seconds"; the blue tap flash on the cards. Dead code out: `liveKnots`, `liveSeams`, `VERSION_RE`, one unused import (all of `src/` searched).
- All new checks fail on v1.40.375. **Performance:** the pack's frame is 1.09 × the Deep's (34.7 against 31.8 ms, 15 s each), under the 1.1 bound; the 1.49 of audit 430 was steps of 16.7 ms in a median.
- D-521 … D-528 match the code, but for D-528's "gone with them" (D-529). Sessions 424–429 → `archive/`. Facts for the save slots: `04-Roadmap-14.md`.
- **Workflow review** (D-138). Too little: a message is checked by its text, not by whether it can be seen; ask what is on top (`elementFromPoint`) where a sheet may lie over it. Too much: nothing new.

## Build 436 — three save slots and the game's own question (v1.40.377, D-530; F-4, F-5)
- `slots.js` (the store, the title's cards, the questions), `askbox.js` (the card). `SAVE_FORMAT` 50: `playedAt`, stamped by the store at each write, not by `toSave`. `confirm()` is gone from `src/`.
- **B-207 fixed** (old): New World and New Cycle emptied the save before the new world was written; with storage full, the old world and its records were lost. Now overwritten in one write.
- **B-208 fixed** (old): a browser that blocks storage throws on the word `localStorage`; the Log's default argument did, and the page never started.
- The Log's one fill reads the picked slot, else the slot played last, so an old world still fills it when the first New World goes to another slot.
- `newWorld` in `pinworld.cjs` answers the question (`replace` unless told); `answer(page, id)` for the others. A browser pop-up is a failure in `slots.cjs`.
- **Proof:** on v1.40.376 a New World with storage full leaves no save, a blocked browser never starts, and the question is a pop-up. Six faults put in on purpose (saving to the picked slot, saving from the title, no second look, no focus trap, emptying first, a made-up date) each fail `slots.cjs`.
- Measured: the title at 320 × 568 Large to 1280 × 800, three filled cards of the longest words, all four questions: nothing cut, targets ≥ 44 px, no scroll in a question.
