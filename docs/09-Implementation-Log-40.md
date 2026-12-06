# 09 — Implementation Log, part 40

Continues `09-Implementation-Log-39.md` (part 39 at 7.5 KB after session 306). Newest last.

## Session 307 — Design: M29 Leanings planned (v1.22.248, D-371, D-372)
- Play-test (1280×720, Drift, pinned seed, 40 s of mining with keys + mouse): the loop reads; cargo fills at 20 in
  ~40 s. **B-155:** at that moment the toast "Cargo full — return to the Nexus" and the bottom hint "Cargo full — follow
  the arrow back to the Nexus" show together (one thing said twice). Logged for Audit 309 (D-372). No page errors.
- Choice: M22…M28 each added a site kind; every cycle is still the same game on a new seed (D-062 deferred cycle
  variety). M29 = Leanings: a New Cycle's world holds twice one family (knots / chords / seeps / bolides), picked from
  two seeded offers or Plain. Specs S-100a…c in `07-Build-Specs-43.md`; Q-071 (New World offer) open, leaning no.
- Probe (node, 16 seeds × 160 / 256, `src/` copied with one count doubled): knots 16 / 15.9, chords 24, seeps 12,
  bolides 8 placed; later families lose ≤ 1 site in 16 worlds; all four doubled at once: knots 14, seeps 11.5,
  bolides 7 (so one family a world). `new Game` 256 within noise (20.7–24.0 ms vs 23.1).
- Code read for the specs: site counts are module constants (`KNOT_MAX` etc. bound the `valid*Skip` filters), so S-100a
  makes them per game; `main.js` New Cycle still uses `confirm()` (the chooser replaces it in a `back.js` layer).

## Session 308 — Build: S-100a Leanings, the pick (v1.22.249, D-373)
- Shipped `lean.js` (counts, offer), `leanui.js` (chooser), `LEANINGS` in `config-2.js`, the lean threaded through the
  site draws, save format 40, `tests/lean.cjs` (node + 390×844 browser); `cycle.cjs` now cancels with Esc and picks Plain.
- Observed (64 seeds): doubled family ≥ 15.9 / 16 of its target at 160 and 256; other families ≥ 99 %; `new Game` time
  unchanged (9–22 ms). Seed 4242 at 256 knotted places 15 knots (one site misses its 1000 tries), so the test asks ≥ 13.
- Screenshot 390×844: the chooser reads clearly (two leanings, Plain dimmer, ✕); sheet made opaque (title showed through).
- No new bugs. B-155 still waits for Audit 309.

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
