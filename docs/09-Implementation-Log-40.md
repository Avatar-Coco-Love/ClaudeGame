# 09 — Implementation Log, part 40

Continues `09-Implementation-Log-39.md` (part 39 at 7.5 KB after session 306); sessions 307–308 archived in audit 314 (`archive/2026-12-06-09-sessions-304-308.md`). Newest last.

## Session 309 — Audit: B-155 cargo full said once, 09 archive (v1.22.250, D-374)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-100a `lean.js`, `leanui.js`,
  `worldsetup.js` lean / skip maxima, `siteChain` lean argument, save 40 upgrade, New Cycle chooser flow. No new bugs.
- Fixed B-155 (D-374): no toast on 'cargo-full'; the hint says it. New `hud.cjs` check fails on the old code (toast
  "Cargo full — return to the Nexus" seen), passes on the new. Screenshot 1280×720: one line, the hint, no toast.
- D-368…373 checked against the code: match. Audit 299's two-knots-one-toast watch closed (never seen).
- Archive: sessions 299–303 → `archive/2026-12-05-09-sessions-299-303.md` (word for word). Changelog 6.4 KB: no archive yet.
- Workflow review: nothing to change (D-374). Next: S-100b.
## Session 310 — Build: S-100b Leanings read (v1.22.251, D-375)
- New `leanview.js` (toast text, legend head, Nexus line); `maplegend.js` `fillLegend(el, kinds, head)` + exported
  `glyph`; `leanui.js` puts the family glyph on each leaning button; `guide.js` Leanings card (`guideState.cycle`);
  main.js +2 lines (575): the toast moved from the ending's callback into `newCycle`, so the title path toasts too.
- New `tests/leanview.cjs` (3 checks, in smoke after `lean`): fails on the old code (no glyph / head / line / card).
  Measured 320×568 Large, every kind + head: kinds 6 lines, head on screen and clear. Shot 390×844: glyphs read
  (seep square, knot loop) beside the names. No bugs found. Next: S-100c `leanrun` gate.
## Session 311 — Build: S-100c `leanrun` gate, M29 ✅ (v1.23.252, D-376)
- `runBot` takes `lean`; knotrun / chordrun / seeprun / bolidrun take `--lean=<key>`, the last three `--mix` (160 / 256).
  New `tools/leanrun.mjs` (in smoke via `lean.cjs` `gateChecks`, end of its browser checks; prestarted `--no-time`).
- 32 seeds: all four gates PASS doubled; Surge ÷ Drift 1.00 / 0.94 / 0.91 / 1.01; new Game 1.02–1.10× plain. No tuning.
- Observed: at 16 seeds welling read 0.815 (its gate's band edge) and plain chord 0.899: 16 was too few (D-376).
  A median-of-pairs build timing hit 1.16× under 4 busy cores: moved after the gates idle, fastest-of-5. No bugs.
- New checks fail on the old code (no `tools/leanrun.mjs`). Next: Design 312.
## Session 312 — Design: leanings play-tested, M30 the Ledger planned (v1.23.253, D-377 / D-378)
- Play-test (Playwright 390×844, Drift): an ended cycle-0 save → New Cycle → each of the four leanings picked on the real
  chooser, 6 s of play, the map opened. Toasts "Cycle 1 · <Name>: twice the …" and legend heads right; no page errors.
- Probe (node, 16 seeds × 160 / 256): sites exactly ×2 (knots 15.9 at 160); ring 1 doubles; the nearest doubled site is
  no nearer home (28–32 vs 29–35 cells), so a leaning is felt from ring 1; pairs sit closer (bolides 17 vs 32–33 cells).
  Offer fairness over 4 000 seeds: each leaning 49–51 %. Bolide / Seep marks wait to be seen (as plain). No bugs.
- Planned M30 the Ledger (D-377): `records.cycles[n].lean`, the chooser's small line shows each leaning's best, a Cycles
  sheet; specs S-101a…c in new `07-…-44`, order + v1.24 at c (D-378), Q-072 (biased offer: leaning no). New `06-…-58`.
- Observed: the chooser's per-button small line ("This world only") is unused space the Ledger fills (no new line).
## Session 313 — Build: S-101a the Ledger (v1.23.254, D-379)
- New `ledger.js`; finishes record `lean`; save 41 (`ledgerLeans`: the save's own ended leaning cycle keeps it);
  ending card "Leaning" / "Best <Name>" (from that leaning's 2nd finish). New `tests/ledger.cjs` (6 checks, in smoke
  after `lean` / `leanview`): fails on the old code (no module).
- Observed: at 320×568 Large the ending card scrolled 97 px with the new rows (times wrapped to 2 lines; the old card
  already overflowed at cycle ≥ 1). Packed tighter there (D-379): 0 px. Shot viewed: every row and both buttons show.
- **B-156** (flaky under load, not loosened): in Design 312's first full smoke (~1500 s instead of ~500 s, a slow
  machine) the S-46b2 check "new world under 4× CPU throttle ≤ 150 ms" read 156 ms; alone it read 98 ms and an
  unchanged rerun passed. Watch it; if it recurs, time it after the gates idle (as D-376 did for builds).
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
