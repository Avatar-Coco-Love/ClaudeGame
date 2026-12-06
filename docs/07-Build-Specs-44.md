# 07 — Build Specs, part 44: M30 the Ledger (Design 312, D-377)

Every finished cycle is written down with its leaning, and the New Cycle card reads it back: each leaning shows its
best time or "Not finished yet". The pick (M29) gets a reason that is not power (D-062): a record to chase, a leaning
not yet seen. Order (D-378): S-101a → S-101b → S-101c. One PR each (D-063), each usable end to end (D-139). `main.js`
(575) and `render.js` near 600: a call at most there; the rule in a new `ledger.js`, the sheet in a new `ledgerui.js`.

**Design 312 play-test** (all four leanings via the real chooser at 390×844, Drift, 6 s of play each; node probe,
16 seeds × 160 / 256): toasts and legend heads read right, no page errors. A leaning doubles ring 1's sites (knots
4 → 8, chords 6 → 12, seeps 3 → 6, bolides 2 → 4) but the nearest doubled site sits as far from home as in a plain
world (28–32 cells vs 29–35), so a leaning is felt from ring 1 on, not at the Nexus: kept (D-377). Doubled sites sit
closer together (least pair gap: knots 9 vs 13–14 cells, seeps 12–13 vs 22–23, bolides 17 vs 32–33); leanrun already showed the
second of a pair does not pay as if free. Offers are fair: 4 000 seeds offer each leaning 49–51 %. Bolides and Seeps
mark the map only once seen, so a Heavy world's map reads plain until the first find: kept (marks are memory, D-305).

## S-101a — the Ledger: a finished cycle records its leaning; the ending card names it (M30, D-377)
- `recordCycle` (ending.js) adds `lean: game.lean` (a key or null) to `records.cycles[n]`. New `ledger.js`:
  `leanBest(records, lean)` = least `time` over cycles with that lean (null = Plain), else null; `cleanRecords` keeps
  each cycle entry's `lean` only through `validLean` (B-057: junk → null) and drops entries whose `time` is not a
  finite number ≥ 0.
- Save (format + 1, upgrade step): every old `records.cycles` entry gets `lean: null`, except the save's own cycle
  when it has ended and `save.lean` is valid (that one was played leaning). A cycle finished leaning before this slice
  in an earlier cycle reads Plain: accepted (at most a few days of v1.23).
- Ending card: in a leaning world a row "Leaning" = "Knotted" and, from the second finish of that leaning, "Best
  Knotted" = its best time (the old "Best of n cycles" row stays). Plain worlds: no new row.
- Checks (`ledger.cjs`, fails on today's code: no module): a finish records `lean`; `leanBest` over a hand-made
  ledger (two Knotted, one Plain, junk); a format-40 save with an ended Welling world upgrades to `lean: 'welling'`
  on its cycle and null elsewhere; junk `lean` / `time` cleaned; the ending card rows at 320×568 Large (no scroll).

## S-101b — the chooser reads the Ledger
- Each New Cycle button's small line (today "This world only" / "Every site kind as usual") becomes the Ledger's:
  "Best 18:42" when that leaning (or Plain) has a finish, else "Not finished yet" (Plain: "Not finished yet" never
  shows once cycle 0 is done, as cycle 0 is Plain). No new line, so D-375's fit holds.
- Checks (`ledger.cjs`): with a ledger of one Knotted finish, an offer holding Knotted shows its best and the other
  leaning "Not finished yet"; the three buttons still fit 320×568 Large (≥ 44 px each, no scroll). Shot 390×844.

## S-101c — the Cycles sheet: every finish, one line each (M30 ✅ when built)
- The title's cycle line ("Cycle 3 · Knotted · best 18:42…") becomes a button (cycle ≥ 1 only) opening a `back.js`
  layer "Cycles" (`ledgerui.js`): newest first, one row per finished cycle: "Cycle n", the leaning's glyph and name
  (or Plain), the time, "Drift n · Surge n" Spires (both counts, neither ranked: pillar 2). The list scrolls inside
  the sheet past the screen; Esc / ✕ / back close it. No delete, no share.
- Checks: rows match `records.cycles` (a 30-cycle ledger scrolls inside the sheet, page does not); Esc closes; the
  line is not a button at cycle 0; fit at 320×568 Large. Shot 390×844. Version: M30 ✅ takes the next minor (v1.24,
  `MINOR_NAMES`, D-368's check).

## Cut (D-377)
Rewards for a leaning's first finish (power, D-062); an offer biased toward unfinished leanings (the seeded offer
stays fair, Q-072); online boards (no server, Q-068); per-leaning feats; a seventh site kind; deleting ledger rows.
