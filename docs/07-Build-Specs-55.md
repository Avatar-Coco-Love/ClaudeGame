# 07 — Build Specs, part 55: M38 the world remembered (Design 372, D-450)

Continues `07-Build-Specs-54.md` (M37 the World code). One PR each (D-063); each slice usable end to end (D-139).

**Design 372 play-test** (v1.31.312, scratch Playwright run, 360 × 640 phone and 740 × 360 landscape): one code
(`008F-1SPB`, seed 555123, Welling) typed on the New Cycle card from a Drift save and from a Surge save gave the same
world (cell hash equal), the code's leaning (not the card's offer), the player's own mode, and the same code back on
the Ending. A Plain code (`008F-1SHK`) and a Knotted one in landscape read and began right; no page errors. Found:
- A replayed code leaves nothing to compare against: its Ending shows only "Best of n cycles" (every world), and the
  Cycles sheet lists each run as an unrelated row. The point of a code (play it again, beat it) is not shown.
- On the Cycles sheet the code is plain text (the Ending's is a copy button), so replaying an old row means retyping it.
- A player who never finished a cycle has no field to type a friend's code into (New Cycle needs a finished world):
  by design (cycle 0 teaches, D-446 cut list); Q-081 keeps it open.

## S-109a — this world's best (no save change)
- `worldcode.js` `worldRuns(cycles, seed, lean)` → `{ runs, best, bestCycle }` from `records.cycles` rows with that
  `seed` and `lean` (rows without a seed never match). Pure; Node checks: 0 / 1 / 3 matching rows, a same-seed row with
  another leaning does not match, ties keep the earlier cycle.
- Ending card (after `recordCycle`): when this cycle's code has **2+ runs**, one more row under "World code":
  "This world" → "run 3 · best 13m 20s", or "run 3 · new best" when this run is the best. One run: no row (the card is
  unchanged for a first play). Built in `worldcode.js` beside `codeRow` (`main.js` is at 590 lines: one call only).
- Cycles sheet (`ledgerui.js`): a row whose code has 2+ runs adds " · run k of n" to its code line, and the best run
  of that code "· best". `textsweep.cjs` plants a save with one code played 3 times (Ending + Cycles sheet clean at
  320 × 568 Large, no scroll added on the Ending's small-phone layout, D-448).
- Checks (`worldcode.cjs`): planted 3 runs of one code + one other → Ending row text, sheet markers on exactly those 3
  rows; a first-run code shows no row (fails on the old code: no row ever).

## S-109b — play an old world again from the Ledger
- The Cycles sheet's code becomes the Ending's copy button (`copyCode`, same look; label "Copied").
- When the title offers New Cycle (the save is ended), each coded row also has "Play again" (a small secondary button,
  ≥ 44 px tall on touch): it closes the sheet and opens the New Cycle card with the code field open and filled, the
  live line already reading "Cycle n from XXXX-XXXX: …"; one tap on Begin starts it. Mid-cycle (no New Cycle) no
  "Play again": a finished world is never thrown away from the Ledger.
- Back / Esc from the filled field returns to the leaning buttons (layer `leancode`, D-449), not the sheet.
- Checks: copy writes the code; "Play again" hidden mid-cycle; from an ended save it fills the field and Begin starts that
  seed and lean (cells equal a direct `new Game`); `textsweep.cjs` row at 320 × 568 Large fits.
- M38 ✅ after b: VERSION minor 1.32, `historyparts.js` names "M38 the world remembered", Guide World code row adds
  "The Cycles sheet keeps each world's best run".

## Cut (this pass)
- Ghost runs / a replay of the best run: a recording system (inputs or positions per frame) for one comparison line.
- A per-mode best: one best per world; the Ending's Spire counts already say how it was played (pillar 2: no mode ranks).
- A daily world (a code from the date): same reason to replay as M38, but cycle depth with no play data (D-446).
