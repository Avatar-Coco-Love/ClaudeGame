# 09 — Implementation Log, part 40

Continues `09-Implementation-Log-39.md` (part 39 at 7.5 KB after session 306); sessions 307–308 archived in audit 314 (`archive/2026-12-06-09-sessions-304-308.md`), sessions 309–313 in audit 319 (`archive/2026-12-07-09-sessions-309-313.md`). Newest last.

## Session 314 — Audit: smoke steadiness, 09 + changelog archives (v1.23.255, D-380)
- No subagent tool: sweep in-session, newest code first (D-232): `ledger.js`, `lean.js`, `leanui.js`, `leanview.js`,
  `ending.js` `recordCycle`, save 41 `ledgerLeans`, `cleanRecords`. No new bugs.
- D-374…379 checked against the code (no cargo toast, `.lg-head`, `lean.cjs` fastest-of-5, ledger rows, 320×568
  pack): match. No debt carried twice (D-144). Largest files: config 589, render 587, smoke 576 lines.
- B-156 fixed (D-380): fastest of 3 builds a seed. Measured idle 94 ms; under 8 busy loops one-build 122, new 101.
- Workflow review: orchestrator saw 8 false FAILs from a VERSION bump mid-smoke and B-156 under load. New check
  `unchanged.cjs` (D-380): proven by touching a file after a snap (named), none untouched.
- Archive: sessions 304–308 → `archive/2026-12-06-09-sessions-304-308.md`; changelog v1.21.226–237 → archive part
  (05 was 7.7 KB; `historyparts.js` lists it). Next: S-101b.

## Session 315 — Build: S-101b the chooser reads the Ledger (v1.23.256, D-381)
- `leanui.js`: each New Cycle button's small line is `leanBest` for its leaning (Plain: null) → "Best 15m 00s", else
  "Not finished yet". `main.js` passes `save.records` (one token). `fmtTime` kept over the spec's "18:42" (D-381).
- Check (`ledger.cjs`, fails on the old code: proven by stashing `src/`): a ledger with one Knotted finish and a seed
  whose offer holds Knotted → Knotted "Best 15m 00s", other "Not finished yet", Plain "Best 8m 20s"; fits 320×568 Large.
- Shot 390×844: three buttons read clean, small lines under each, no overlap. No bugs found. Next: S-101c.

## Session 316 — Build: S-101c the Cycles sheet, M30 ✅ (v1.24.257, D-382)
- `ledgerui.js` (new): `ledgerList` + `setupLedger`; `#cycle-line` → a button opening the `#cycles` sheet (back.js
  layer, Esc / ✕ / tap outside close). `index.html`, `style.css` (+10 lines), `main.js` +2. `MINOR_NAMES` 1.24.
- Checks (`ledger.cjs`, fail on the old code: no module, the line was a `<p>`): `ledgerList` order / junk; a 30-cycle
  ledger opens 30 rows newest first with 6 Knotted glyphs, the sheet scrolls and the page does not, fits 320×568
  Large, ✕ ≥ 44 px, Esc closes; 390×844 the same; cycle 0 shows no line.
- Shots 390×844: rows read clean (name, time right, Spires under); Plain rows sit a glyph left of leaning names,
  accepted. Title line wraps to two lines at 390 with " ›". No bugs found. Next: Design 317.
