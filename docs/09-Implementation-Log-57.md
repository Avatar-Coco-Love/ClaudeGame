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
