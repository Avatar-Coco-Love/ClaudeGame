# 09 — Implementation Log, part 38

Continues `09-Implementation-Log-37.md` (part 37 at 7.9 KB after session 286); sessions 287–288 archived in audit 294 (`archive/2026-12-05-09-sessions-284-288.md`), 289–293 in audit 299 (`archive/2026-12-05-09-sessions-289-293.md`). Newest last.

## Session 294 — Audit: `main.js` split (toasts), `hudzone.cjs` fold drift, 09 archive (v1.21.235, D-359)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-98b `history.js` paging (gen / busy
  hold on reopen and on a failed part: fine), D-354 CSS, S-98c strip, `hudzone.cjs` / `touch.cjs` / `history.cjs`.
- Probe: `hudzone.cjs` with 13 more portrait sizes: 401×800, 412×780 / 800, 393×760, 430×800 failed ("column off the
  map edge"): test drift, not a game bug (the CSS folds at ≤ 800; aim zone clear). Fixed in the test, D-359.
- Debt carried twice first (D-144): `main.js` 593 → 566 (toasts → `toast.js`), D-359. No B-xxx this audit.
- D-353…358 match the code. Archive: sessions 284–288 → `archive/2026-12-05-09-sessions-284-288.md`.
- Workflow review (D-138): a gate that guesses a breakpoint drifts from the CSS; tie it to the same numbers (D-359).
  Too much: none seen; too little: realistic browser viewports (with toolbars) in layout gates.

## Session 295 — Build: S-99a knots: sites, the island rule, pay, shatter, save (v1.21.236, D-360)
- New `knot.js` (sites, flood, free / shatter, save, `clearKnots`), `T.KNOT` 19, save format 39 (`knots`,
  `knotSkip`, 38 → 39 skips a site with an explored / broken cell in its 5×5). `game.js` 583 → 585 lines.
- `knot.cjs` (6 checks, ~3 s): placement 64 seeds × 160 / 256 (4 + 4 every seed; a whole game at seed 4242 builds in 34 / 55 ms), the
  ring rules (d1 frees on the 8th cell, d2 frees, 7 of 8 holds, a corner-only join holds, woven open), the real beam
  shatters the knot in ~6 s at the start build, no pay; Drift = Surge; save round trip, old save, grown world.
- Observed: a knot is a plain blue-edged cell for now (b1 gives it its mark). No bugs found.

## Session 296 — Build: S-99b1 the knot's read (v1.21.237, D-361)
- New `knotview.js`: the loop mark (seen only), the islet's outer-edge outline at ≤ 18 cells (cached on the site,
  cleared by `knot.js` on a break within 19 cells), the warn tick (≤ 1 / 0.3 s on `stats.time`), toasts, the hint.
  `knot.js` gains `islandCells` and the free chime / shatter crack; hooks: one line each in `beam.js`, `render.js`
  (587 lines), `main.js` (569). KNOT_EDGE blue → ivory (`colours.cjs`: the blue was ΔE 13 from the Veil rock edge).
- `knotview.cjs` 5 node + 1 browser check; `audio.cjs` knot tick (peak −40 dBFS) / crack (−36.5) under the chord note
  (−33.6); `colours.cjs` 16 knot pairs. `05` near the cap: v1.21.208–211 archived word for word (`historyparts.js`).
- Observed (1280×720 screenshot, moat cut to one tie cell): the loop reads as its own glyph on the dark cell; the
  outline at 0.4 alpha was lost against the rock edges, raised to 0.55. `08-…-4` is at 8.0 KB: the next system line
  starts part 5. No bugs found.

## Session 297 — Design: knots play-tested, S-99b2…c refined (v1.21.238, D-362)
- Browser (Playwright, 1280×720 + 390×844, Drift + Surge, Veil + Deep, d1 + d2 moats part cut, one to a single tie,
  one freed): the loop mark and the freed toast read well on both sizes. The islet outline drew 0 edges in every
  part-cut moat (B-152: S-99b1's ≤ 18-cell region only forms in open caves; its test carved a 45×45 hole).
- Node probe (real beam, mid build, 16 seeds × 2 sizes × 8 knots): all freed, 0 shattered; cut median d1 Veil 2.6 s /
  Deep 5.7, d2 6.4 / 11.7; Drift = Surge. Every d1 cut grazed the knot 1–2 frames at a time (B-153: 3–7 warn ticks
  and the "don't hit it" hint during correct play). Phone: the zone toast can sit over a knot near the core (minor).
- Specs: S-99b2 tie marks + quiet graze (fixes B-152 / B-153), S-99b3 map / Guide, S-99c with the probe's numbers, in
  new part `07-Build-Specs-42.md`; part 41's old b2 / c point there.
- Smoke run 1: 1057 / 1058, `bigworld.cjs` new-Game-at-256 budget median 158 ms > 150 under full-smoke load (alone:
  110 / 118 ms, docs-only diff); run 2 clean. Watch it: a second miss gets a load-proof check (CLAUDE.md).
