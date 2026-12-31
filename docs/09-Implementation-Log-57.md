# 09 — Implementation Log, part 57

Older sessions: `archive/`, the list in `09-Implementation-Log.md`. Newest at the end; continued in part 58.

## Audit 439 — the newest code; one world, one tab; B-209 … B-211 (v1.40.380, D-534)
- Sweep in-session, newest first: the first-find card, the slots, the question card, then what they stand on (`back`, `input`, `log`, `main`'s loop, `sw`), the card's 19 texts against the code (all true).
- **B-209 fixed** (old, worse since the slots): the same world in two tabs. Start it in A, go on in B, close B and then A: A's page hide wrote its old world over B's. Closing a window with both does it by itself. Found by asking what "the last to save wins" (D-530) means when the last to save is the older one.
- **B-210 fixed:** a held key counted as new presses once the card or sheet that took it was gone. Esc held closed Settings, the pause menu and then opened it again; on the find card it opened the pause menu, Enter there the Core Matrix. The card also took F-keys and Ctrl keys from the browser.
- **B-211 fixed:** two tabs, one Log: each wrote its whole copy, so the other's finds went.
- Small: a question asked again gives the focus back to its first opener; `saveformat.cjs` runs alone (carried since 435).
- **Proof:** on v1.40.379 the four new checks fail (`slots`, `findcard`, `back`, `log`). `back.cjs` took the save away in mid-play to see it come back; that is now "deleted in another tab", so it reads a changed number instead.
- **Performance:** the pack's frame 1.00 × the Deep's (≤ 1.1). Dead code: all exports of `src/` searched; what is unused there is used by tests. D-529 … D-533 match the code but for the line D-534 replaces.
- Sessions 430–434 → `archive/`. The 30 emptied parts of this log (23–51, 55) only pointed at archives: gone, part 1 says how to find a session.
- **Workflow review** (D-138). Too little: a decision that reads "as before" was never tried; two tabs is a test now, and "as before" in a decision should name what before does. Too much: pointer files; `docs/` had 30 that said nothing.
- Viewed: the stopped tab's title at 320 × 568 Large.

## Session 440 — Build: S-124, the Log in one tap (v1.40.381, D-535)
- `#log-btn` (▤, L) in `.buttons`, absolute, so nothing else moved; `logui.js` `show` / `hide` / `dot`; `LogBook.untold`, `tellAll`; `loadSheet` shared by the card and the Log. `sheetUp()` in `main.js` = pause, card or Log open.
- The ending's block left `main.js` for `endcard.js` (599 → 580 lines), its behaviour as it was (`ending.cjs` unchanged and green).
- **Measured:** 15 screen sizes, ▤ on no box, not in the aim zone. Rows with all 19 met: 117–157 px at 390 × 844, 134–192 at 320 × 568, 141–224 Large. At 14 px text the longest was 271 px, over the 240 of the spec: the words are 13 px, as the old rules were.
- **Caught by the new test:** scrolling to the first new row stopped 28 px short, since the header moves up before it sticks.
- The line "Arc and Pulse are beam modes" above the rows is gone: no row names them any more.
- Tests: `log.cjs` (play, both modes: four ways to close, dot, "New", mode's weather, a stored L), `keys.cjs`, `guide.cjs` (the rules it held are read from `finds.js`), ▤ in every list of HUD boxes. On the old code `log.cjs` fails.
- Viewed: the dot and "New" at 390 and 320, the Log at 390 and 320 Large, the HUD at 320 × 568, 844 × 390, 1280 × 720.

## Session 441 — Build: S-125, the creatures in the Log (v1.40.382, D-536)
- `log.js` `FOES` (met rules), `rowOf`; `cleanLog`, `scanLog`, `write`, `untold`, `tellAll` take `foes`. `finds.js` `CREATURES` (texts, both modes). `logui.js`: one `row()` for both lists, `#log-foes` under its heading.
- `tools/finds.cjs`: seven tiles more, each in a tunnel of its own ring; the sheet is 5 × 5 now, 71 KB (was 60; the cap is 80).
- **Measured** at 320 × 568 Large: the first texts made rows of up to 266 px, over the 240; the Feint, Motes and Burrower ones were cut. Now 162–224.
- Tests: `log.cjs`: each of the seven met alone; far, dark, dead or fading not; a Burrower under rock not; old Log and fill none; two tabs joined; the dot and "New" in Surge play, the words after a switch. On the old code it fails.
- Changed for the design: `log.cjs` (an empty Log has `foes`; 26 entries and 25 pictures shown; no Glitch may spawn in the find's dot test, as it would light the dot), `findcard.cjs` (tiles = finds + creatures, 25), `guide.cjs` (the Log card's sentence), `wander.cjs` (its hand-made Log has `foes`).
- Viewed: the sheet, the seven rows in Surge, the Glitch's "New" at 390 × 844.
