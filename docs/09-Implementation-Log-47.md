# 09 — Implementation Log, part 47

Continues `09-Implementation-Log-46.md` (part 46 at 7.5 KB after session 367). Newest last. Session 368 archived in audit 374 (`archive/2026-12-18-09-sessions-364-368.md`). Sessions 369–373 in audit 384 (`archive/2026-12-20-09-sessions-369-373.md`).

## Audit 374 — the World code / Ledger / leaning card sweep, B-172, 09 + changelog archives (v1.31.315)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `worldcode.js` (encode / decode /
  `worldRuns` / `worldRow` / `copyCode`), `ledgerui.js`, `leanui.js` (+ the `leancode` back layer), `worldcode.cjs`.
- **B-172 (fixed):** a second tap on the Ending's code within 1.5 s: the first tap's timer reset "Copied" to "World code"
  early. `copyCode` keeps one timer and restarts it. New check in `worldcode.cjs` fails on the old code (proved).
- Checked, no bug: closing the card with the code field open closes `leancode` too (back.js closes layers above);
  Begin from a code the same; `worldRuns` ignores cycle 0 and rows without a seed on both the Ending and the sheet;
  a tie keeps the earlier best (D-451). D-447…451 match the code. No debt carried twice (audits 364 / 369: none open).
- Archives: `09` sessions 364–368 → `archive/2026-12-18-09-sessions-364-368.md`; 05 v1.28.292–v1.29.299 →
  `archive/changelog-v1.28.292-v1.29.299.md` (HISTORY_PARTS updated).
- Workflow (D-138): too much: nothing new. Too little: nothing new; the M37 / M38 slices came with their own checks, so
  the sweep found only a timing edge. Next: Build 375 S-109b "Play again".

## Build 375 — S-109b "Play again" from the Cycles sheet, M38 ✅ (v1.32.316)
- `ledgerui.js`: the row's code is a `.code-copy` button (copies, "Copied"); on an ended save each coded row has
  "Play again" (`.cy-again`, 44 px) → `setupLedger`'s `onPlay(code)` → `newCycle(…, code)` → `chooseLean(…, code)`
  opens the `leancode` field filled, Begin focused (`leanui.js` `openField`). `historyparts` 1.32, Guide row line.
- Checks (`worldcode.cjs` `playAgain`): mid-cycle no Play again + copy; ended: 3 buttons ≥ 44 px, sheet closed, field
  "Cycle 4 from EPYD-2RP4: Welling", Begin focused, Esc → leaning buttons; Begin = that seed / lean / cells, Surge kept.
  Fails on the old code (proved). `textsweep.cjs` row "play again" (15 overlays, all fit 320 × 568 Large).
- Observed (screenshot viewed): at Large text "· best" wraps under the code on a 320 px row; readable, left as is. No bug.
