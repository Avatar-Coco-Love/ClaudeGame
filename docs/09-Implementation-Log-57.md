# 09 — Implementation Log, part 57

Continues `09-Implementation-Log-56.md` (part 56 at 7.3 KB after session 436). Newest at the end.

## Session 437 — Design: the first-find card, the Log button, the creatures (v1.40.378, D-531, D-532)
- No gameplay code. Specs S-123 (`07-…-69`), S-124, S-125 (`-70`), each one PR. New questions: Q-087 (texts), Q-088 (≡ opens the pause menu).
- **Prototyped on a scratch copy:** the card over a held world, 16 pictures drawn by the game's own renderer, ▤ in the HUD, the fuller Log. Viewed at 390 × 844, 360 × 640, 320 × 568 Large, 568 × 320 Large, 844 × 390, 1280 × 800.
- **The text beside the picture was too narrow:** the Spire's card stood 460 px tall at 320 × 568 Large, and all but three cards scrolled at 568 × 320 Large. What to do now runs under the picture: 379 px, and nothing scrolls anywhere.
- **The toast's 12 s would have been a nuisance as a card** (6 to 8 stops in five minutes): measured with a buying miner before choosing 60 s.
- **The Log button's place** was found by `hudzone.cjs` and `touch.cjs`, not by eye: beside ♪ it hits the bank card at 360–412 px; under ≡ only the 1 s mode name and the boss's bar were in its way.
- The whole smoke on the prototype: four test files need a change, listed in part 70.
- Space held while mining doesn't close the card, a press in the first 0.6 s doesn't, Esc closes it alone (*measured*).

## Session 438 — Build: S-123, the first-find card (v1.40.379, D-533)
- `findcard.js`, `finds.js`, `tools/finds.cjs` → `icons/finds.webp` (18 tiles, 59 KB); `hail.js` opens a card where it said a toast; `told` in the Log's key; the `hail` texts in `LOG` are gone.
- **Found while building:** `hail.js` could point at nothing for the six kinds it never spoke for: the Triad and the Antipode count as met from anywhere once risen, a Spire once any is seen, a boss also when down. Each has its own place now, live ones only. Their own pieces (foes within 8 cells) would have held their card back for the whole fight.
- **Caught by the new test before it shipped:** `back.js` asked "busy?" without passing the key, so Esc threw while a card was open; an early phone back takes its history entry with it, so the card puts one back.
- Tests: `hail.cjs`, `wander.cjs` ask for the card, `spirehint.cjs` for the Spire's and closes it, `log.cjs` knows `told`; new `findcard.cjs`; `textsweep.cjs` has the card.
- Tallest card 342 px (320 × 568 Large); none scrolls at the six sizes. Viewed: 1280 × 800 in play, 390, 320 Large, 568 Large, 844.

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
